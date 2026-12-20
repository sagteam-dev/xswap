# Installing the XSwap MCP server

XSwap is a **hosted** MCP server. There is nothing to clone, build, or install for normal use, and no account or API key is required.

- **Endpoint:** `https://xswap.to/mcp`
- **Transport:** Stateless Streamable HTTP (v1.1.0; supports MCP `2026-07-28` `server/discover` and `2025-11-25`..`2024-11-05`)
- **Authentication:** none
- **Docs:** https://xswap.to/developers/
- **OpenAPI 3.1:** https://xswap.to/api/v1/openapi.json

The server exposes six tools: `search_currencies`, `get_quote`, `create_swap`, `get_swap_status`, `create_payment_link`, and `get_payment_link`. It can set up a swap, but it cannot send funds. The user always deposits from their own wallet.

## Cline

Add this entry to `cline_mcp_settings.json` (Cline > MCP Servers > Configure MCP Servers), keeping any servers already there:

```json
{
  "mcpServers": {
    "xswap": {
      "type": "streamableHttp",
      "url": "https://xswap.to/mcp",
      "disabled": false,
      "autoApprove": []
    }
  }
}
```

Use `"type": "streamableHttp"` exactly. Omitting `type` makes Cline try the legacy SSE transport.

CLI:

```bash
cline mcp add xswap https://xswap.to/mcp --transport http --yes
```

Or in the Cline panel: MCP Servers > Remote Servers, name `xswap`, URL `https://xswap.to/mcp`, transport Streamable HTTP.

## Other clients

Claude Code:

```bash
claude mcp add --transport http xswap https://xswap.to/mcp
```

Cursor (`mcp.json` or `.cursor/mcp.json`):

```json
{ "mcpServers": { "xswap": { "url": "https://xswap.to/mcp" } } }
```

Codex CLI (`~/.codex/config.toml`):

```toml
[mcp_servers.xswap]
url = "https://xswap.to/mcp"
```

Gemini CLI (`~/.gemini/settings.json`):

```json
{ "mcpServers": { "xswap": { "httpUrl": "https://xswap.to/mcp" } } }
```

Windsurf (`mcp_config.json`):

```json
{ "mcpServers": { "xswap": { "serverUrl": "https://xswap.to/mcp" } } }
```

ChatGPT: enable developer mode and add a custom connector for `https://xswap.to/mcp` with no authentication.

## Check it works

Ask: "Search XSwap for USDT on TRON and quote 0.01 BTC to ETH." The assistant should call `search_currencies` and `get_quote` against `https://xswap.to/mcp`.

Do not run unpinned package installers for the hosted server. Optional local stdio packages in this repository are separate from the remote endpoint above.
