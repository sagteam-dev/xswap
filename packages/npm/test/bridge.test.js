import { spawn } from "node:child_process";
import { once } from "node:events";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import assert from "node:assert/strict";
import test from "node:test";

const bin = fileURLToPath(new URL("../bin/xswap-mcp.js", import.meta.url));

async function rpc(child, lines, message) {
  child.stdin.write(`${JSON.stringify(message)}\n`);
  const [line] = await once(lines, "line");
  return JSON.parse(line);
}

test("stdio bridge initializes and lists the hosted tools", async () => {
  const child = spawn(process.execPath, [bin], { stdio: ["pipe", "pipe", "pipe"] });
  const lines = createInterface({ input: child.stdout });
  try {
    const initialized = await rpc(child, lines, {
      jsonrpc: "2.0",
      id: 1,
      method: "initialize",
      params: {
        protocolVersion: "2025-03-26",
        capabilities: {},
        clientInfo: { name: "xswap-npm-bridge-test", version: "1.0.0" },
      },
    });
    assert.equal(initialized.result.serverInfo.name, "xswap");

    child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}\n`);

    const listed = await rpc(child, lines, {
      jsonrpc: "2.0",
      id: 2,
      method: "tools/list",
      params: {},
    });
    const names = listed.result.tools.map((tool) => tool.name);
    for (const name of [
      "search_currencies",
      "get_quote",
      "create_swap",
      "get_swap_status",
      "create_payment_link",
      "get_payment_link",
    ]) {
      assert.ok(names.includes(name), `missing tool ${name}`);
    }
  } finally {
    lines.close();
    child.kill("SIGTERM");
    await once(child, "exit").catch(() => undefined);
  }
});
