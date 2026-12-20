# xswap-mcp

stdio-to-HTTP bridge for the hosted XSwap MCP server.

mcp-name: io.github.sagteam-dev/xswap

The process reads MCP JSON-RPC from stdin and forwards each message to `https://xswap.to/mcp`. No API key is required.

```bash
node bin/xswap-mcp.js
```

Most clients should connect to the remote server directly:

```bash
claude mcp add --transport http xswap https://xswap.to/mcp
```
