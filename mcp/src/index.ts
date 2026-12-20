#!/usr/bin/env node
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { createServer } from "./server.js";

const handle = serveStdio(() => createServer());
console.error("xswap MCP server running on stdio (https://xswap.to/api/v1)");

function shutdown(): void {
  void handle.close();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
