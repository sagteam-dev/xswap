#!/usr/bin/env node
/**
 * stdio-to-HTTP bridge for https://xswap.to/mcp
 * Reads newline-delimited JSON-RPC from stdin and writes responses to stdout.
 * Logs go to stderr only.
 */

import readline from "node:readline";

const ENDPOINT = process.env.XSWAP_MCP_URL || "https://xswap.to/mcp";
const USER_AGENT = "xswap-mcp-bridge/1.0.0 (+https://github.com/sagteam-dev/xswap)";

let sessionId;
let protocolVersion = "2025-03-26";

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  void forward(trimmed);
});

rl.on("close", () => {
  process.exit(0);
});

async function forward(line) {
  let message;
  try {
    message = JSON.parse(line);
  } catch {
    write({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32700, message: "Parse error" },
    });
    return;
  }

  try {
    const response = await post(message);
    if (response !== undefined && response !== null) {
      if (Array.isArray(response)) {
        for (const item of response) write(item);
      } else {
        write(response);
      }
    }
  } catch (error) {
    const id = message && typeof message === "object" ? message.id ?? null : null;
    if (id === null || id === undefined) return;
    write({
      jsonrpc: "2.0",
      id,
      error: {
        code: -32000,
        message: error instanceof Error ? error.message : "Bridge request failed",
      },
    });
  }
}

async function post(message) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "User-Agent": USER_AGENT,
    "MCP-Protocol-Version": protocolVersion,
  };
  if (sessionId) headers["Mcp-Session-Id"] = sessionId;

  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers,
    body: JSON.stringify(message),
  });

  const nextSession = response.headers.get("mcp-session-id");
  if (nextSession) sessionId = nextSession;

  if (response.status === 202 || response.status === 204) return null;

  const text = await response.text();
  if (!text) {
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} from ${ENDPOINT}`);
    }
    return null;
  }

  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("text/event-stream") ? parseSse(text) : JSON.parse(text);

  if (payload && payload.result && payload.result.protocolVersion) {
    protocolVersion = payload.result.protocolVersion;
  }

  if (!response.ok && !(payload && payload.error)) {
    throw new Error(`HTTP ${response.status} from ${ENDPOINT}`);
  }

  return payload;
}

function parseSse(text) {
  const events = [];
  for (const block of text.split(/\n\n/)) {
    const data = block
      .split(/\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).trim())
      .join("");
    if (!data) continue;
    events.push(JSON.parse(data));
  }
  if (events.length === 0) return null;
  return events.length === 1 ? events[0] : events;
}

function write(message) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}
