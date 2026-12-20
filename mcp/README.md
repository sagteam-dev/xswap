# XSwap MCP server

Local [Model Context Protocol](https://modelcontextprotocol.io/) server for [xswap.to](https://xswap.to/). It wraps the public REST API at `https://xswap.to/api/v1/` over stdio and exposes the same six tools as the hosted server at `https://xswap.to/mcp`.

No account and no API key are required. The server never asks for private keys or seed phrases. A swap only reserves a one-time deposit address; coins move when the user sends them from their own wallet.

## Tools

| Tool | REST call | Purpose |
| --- | --- | --- |
| `search_currencies` | `GET /api/v1/currencies` | Find network-specific currency ids (`btc`, `usdttrc20`, `usdterc20`). |
| `get_quote` | `GET /api/v1/quote` | Floating-rate estimate, min/max, fees, ETA, warnings. |
| `create_swap` | `POST /api/v1/swaps` | Create an order and return the one-time deposit address. |
| `get_swap_status` | `GET /api/v1/swaps/{id}` | Track `new` through `finished`, `failed`, `refunded`, or `expired`. |
| `create_payment_link` | `POST /api/v1/payment-links` | Make a public pay page and a one-time private key. |
| `get_payment_link` | `GET /api/v1/payment-links/{id}` | Public link info, or payments when the key is supplied. |

## Hosted remote MCP (recommended)

The live stateless Streamable HTTP server (v1.1.0) needs no sign-in, supports MCP protocol `2026-07-28` (`server/discover`, no `initialize`) through `2024-11-05`, and returns both `text` and `structuredContent`:

```bash
claude mcp add --transport http xswap https://xswap.to/mcp
```

Ready-made files:

- Claude Code: [`configs/claude-code-remote.sh`](configs/claude-code-remote.sh)
- Claude Desktop: [`configs/claude-desktop-remote.json`](configs/claude-desktop-remote.json)
- Cursor: [`configs/cursor-remote.json`](configs/cursor-remote.json) → `~/.cursor/mcp.json`
- VS Code: [`configs/vscode-remote.json`](configs/vscode-remote.json) → `.vscode/mcp.json`

Claude (web and desktop) can also add a custom connector with URL `https://xswap.to/mcp`.

## Local stdio server

```bash
cd mcp
npm install
npm test
npm run build
node dist/index.js
```

Point a client at the built binary. Replace the path in the local config files:

- [`configs/claude-code-local.sh`](configs/claude-code-local.sh)
- [`configs/claude-desktop-local.json`](configs/claude-desktop-local.json)
- [`configs/cursor-local.json`](configs/cursor-local.json)
- [`configs/vscode-local.json`](configs/vscode-local.json)

Logs go to stderr so stdout stays a JSON-RPC channel.

## Example prompts

- “Swap 50 USDT on TRON to XRP. My XRP address is r… with tag 12345.”
- “Make me a payment link for 49 USDT on TRON to my address T…, for logo design.”
- “Has anyone paid my link?” (include the private key)

## Rate limits

The hosted API applies per-IP limits: 120/min currency search, 30/min quotes and status, 10/hour new swaps, 3/hour and 6/day payment links. See [https://xswap.to/developers/](https://xswap.to/developers/).
