# xswap-mcp

stdio-to-HTTP bridge for the hosted XSwap MCP server at `https://xswap.to/mcp`.

mcp-name: io.github.sagteam-dev/xswap

Zero third-party dependencies. No API key is required.

```bash
python -m xswap_mcp
```

Most clients should connect to the remote server directly:

```bash
claude mcp add --transport http xswap https://xswap.to/mcp
```
