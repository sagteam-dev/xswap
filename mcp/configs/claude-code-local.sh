#!/usr/bin/env bash
# Add the local stdio MCP server to Claude Code.
# Build first: cd mcp && npm install && npm run build
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
claude mcp add xswap-local -- node "$ROOT/dist/index.js"
