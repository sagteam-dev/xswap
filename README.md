# XSwap MCP Server and Crypto Swap API

[![MCP](https://img.shields.io/badge/MCP-xswap.to%2Fmcp-d6ff4b?labelColor=0c1210)](https://xswap.to/mcp)
[![REST API](https://img.shields.io/badge/REST-api%2Fv1-9be7c4?labelColor=0c1210)](https://xswap.to/api/v1/)
[![Docs](https://img.shields.io/badge/docs-developers-ffffff?labelColor=0c1210)](https://xswap.to/developers/)
[![Pages](https://img.shields.io/badge/GitHub%20Pages-live%20site-d6ff4b?labelColor=0c1210)](https://sagteam-dev.github.io/xswap/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Developer kit for [xswap.to](https://xswap.to/): a non-custodial, no-account, floating-rate crypto swap aggregator with **575 currency/network listings**. Use the hosted MCP server, the public REST API, or the local stdio MCP package in this repository.

- Product: [https://xswap.to/](https://xswap.to/)
- Official API and MCP docs: [https://xswap.to/developers/](https://xswap.to/developers/)
- GitHub Pages overview: [https://sagteam-dev.github.io/xswap/](https://sagteam-dev.github.io/xswap/)
- Language-model map: [https://xswap.to/llms.txt](https://xswap.to/llms.txt)

No API key is required. xswap.to never asks for private keys or seed phrases. Creating a swap only reserves a one-time deposit address; the user sends coins from their own wallet.

## Hosted MCP server

Streamable HTTP, no sign-in:

```bash
claude mcp add --transport http xswap https://xswap.to/mcp
```

Cursor (`~/.cursor/mcp.json`):

```json
{ "mcpServers": { "xswap": { "url": "https://xswap.to/mcp" } } }
```

VS Code (`.vscode/mcp.json`):

```json
{ "servers": { "xswap": { "type": "http", "url": "https://xswap.to/mcp" } } }
```

Claude (web and desktop): Settings → Connectors → Add custom connector → `https://xswap.to/mcp`.

Tools: `search_currencies`, `get_quote`, `create_swap`, `get_swap_status`, `create_payment_link`, `get_payment_link`.

## Local MCP package

```bash
cd mcp
npm install
npm test
npm run build
node dist/index.js
```

Client configs for Claude Code, Claude Desktop, Cursor, and VS Code are in [`mcp/configs/`](mcp/configs/). See [`mcp/README.md`](mcp/README.md).

## REST API

Base URL: `https://xswap.to/api/v1/`

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/currencies?q=&limit=` | Search network-specific currency ids |
| `GET` | `/quote?from=&to=&amount=` | Floating-rate estimate |
| `POST` | `/swaps` | Create a swap (`depositAddress`, `trackUrl`) |
| `GET` | `/swaps/{id}` | Swap status |
| `POST` | `/payment-links` | Create a payment link |
| `GET` | `/payment-links/{id}` | Public link, or payments with `X-Link-Key` |
| `POST` | `/payment-links/{id}/off` `/on` | Switch a link off or on |

OpenAPI 3.1: [`api/openapi.yaml`](api/openapi.yaml)

Examples:

```bash
curl "https://xswap.to/api/v1/quote?from=btc&to=eth&amount=0.1"
bash api/examples/curl.sh
python3 api/examples/python.py
node --experimental-strip-types api/examples/typescript.ts
```

Rate limits per IP (IPv6 `/56`): 120/min currencies, 30/min quotes and status, 10/hour new swaps, 3/hour and 6/day payment links.

## Payment Links

Anyone can pay a public page at [https://xswap.to/pay/](https://xswap.to/pay/) with a coin they hold. Each payment is a floating-rate swap paid out to the maker’s address.

## Other channels

- Website in 15 languages: `en`, `es`, `pt`, `de`, `tr`, `ru`, `uk`, `fa`, `ar`, `ja`, `ko`, `zh`, `th`, `id`, `vi`
- Telegram bot: [@xswaptoBot](https://t.me/xswaptoBot)
- Support: [@xswap_to](https://t.me/xswap_to)
- Trustpilot: [https://www.trustpilot.com/review/xswap.to](https://www.trustpilot.com/review/xswap.to)

## Directory and registry manifests

This repository includes the files MCP directories, agent skill catalogs, and package registries look for:

- Official MCP Registry: [`server.json`](server.json) (`io.github.sagteam-dev/xswap`, remote `https://xswap.to/mcp`)
- Client configs: [`.mcp.json`](.mcp.json), [`mcp.json`](mcp.json)
- Glama: [`glama.json`](glama.json)
- Agent skill: [`skills/xswap/SKILL.md`](skills/xswap/SKILL.md)
- Claude plugin and marketplace: [`.claude-plugin/`](.claude-plugin/)
- Cursor plugin: [`.cursor-plugin/plugin.json`](.cursor-plugin/plugin.json)
- Agent Plugins / Hermes: [`plugin.json`](plugin.json)
- Gemini CLI: [`gemini-extension.json`](gemini-extension.json)
- Cline install guide: [`llms-install.md`](llms-install.md)
- npm, PyPI, and Docker stdio bridges: [`packages/`](packages/)

## GitHub Pages

The static SEO site lives in [`docs/`](docs/). [`.github/workflows/pages.yml`](.github/workflows/pages.yml) deploys it on push to `main`.

If the site is not live yet, open **Settings → Pages**, set **Source** to **GitHub Actions**, then re-run the Pages workflow.

## License

[MIT](LICENSE)
