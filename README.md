# Crypto Swap and Crypto Bridge by MCP and API: XSwap Skill, Protocol, and App

<p align="center">
  <img src="assets/logo-400.png" width="96" height="96" alt="XSwap official icon for a no-account crypto swap and crypto bridge">
</p>

![XSwap — No-Account Crypto Swap & Crypto Bridge MCP Server, REST API & Agent Skill](assets/banner.jpg)

[![Crypto swap](https://img.shields.io/badge/crypto%20swap-xswap.to-d6ff4b?labelColor=0c1210)](https://xswap.to/)
[![Crypto bridge](https://img.shields.io/badge/crypto%20bridge-cross--chain-9be7c4?labelColor=0c1210)](https://xswap.to/guides/crypto-bridge-vs-swap/)
[![MCP](https://img.shields.io/badge/MCP-xswap.to%2Fmcp-d6ff4b?labelColor=0c1210)](https://xswap.to/mcp)
[![Skill](https://img.shields.io/badge/skill-npx%20skills%20add-9be7c4?labelColor=0c1210)](#how-to-add-the-xswap-skill--mcp-for-a-crypto-swap-or-crypto-bridge)
[![REST API](https://img.shields.io/badge/REST-api%2Fv1-9be7c4?labelColor=0c1210)](https://xswap.to/api/v1/)
[![Docs](https://img.shields.io/badge/docs-developers-ffffff?labelColor=0c1210)](https://xswap.to/developers/)
[![Pages](https://img.shields.io/badge/GitHub%20Pages-live%20site-d6ff4b?labelColor=0c1210)](https://sagteam-dev.github.io/xswap/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-sagteam-dev-xswap-53cbde8a/badge.svg)](https://www.tensorblock.co/mcp/servers/github-sagteam-dev-xswap-53cbde8a)

Developer kit for a no-account **crypto swap** and cross-chain **crypto bridge** across the coins and networks xswap.to lists. Start a **crypto swap by mcp** (also called **swap by mcp**) through **xswap mcp** at [https://xswap.to/mcp](https://xswap.to/mcp), or a **crypto swap by api** (also called **swap by api**) through the **xswap api** at [https://xswap.to/api/v1/](https://xswap.to/api/v1/). Add the **xswap skill** so an agent knows which path to use.

A crypto swap on xswap.to exchanges one coin for another at a floating rate. A cross-chain pair such as BTC to SOL is what many people search as a crypto bridge or cross-chain crypto bridge: you send one native coin and receive the other coin on its own network. xswap.to does not mint wrapped tokens. See [crypto bridge vs swap](https://xswap.to/guides/crypto-bridge-vs-swap/).

The **xswap skill** is the Agent Skill in [`skills/xswap/SKILL.md`](skills/xswap/SKILL.md). **xswap mcp** is the hosted MCP server. The **xswap protocol** is the quote-to-payout flow every order follows: floating-rate quote, one-time deposit address, user deposit, exchange, payout. The **xswap api** is the public JSON API. The **xswap app** is the swap experience on the [website](https://xswap.to/) and in Telegram [@xswaptoBot](https://t.me/xswaptoBot). The same protocol runs in the app, the API, the skill, and mcp.

- xswap skill: [`skills/xswap/SKILL.md`](skills/xswap/SKILL.md)
- xswap mcp: [https://xswap.to/mcp](https://xswap.to/mcp)
- xswap app: [https://xswap.to/](https://xswap.to/)
- xswap protocol: [https://xswap.to/xswap-protocol/](https://xswap.to/xswap-protocol/)
- xswap api docs: [https://xswap.to/developers/](https://xswap.to/developers/)
- Live OpenAPI 3.1 spec: [https://xswap.to/api/v1/openapi.json](https://xswap.to/api/v1/openapi.json)
- GitHub Pages overview: [https://sagteam-dev.github.io/xswap/](https://sagteam-dev.github.io/xswap/)
- Language-model map: [https://xswap.to/llms.txt](https://xswap.to/llms.txt)

No API key is required. xswap.to never asks for private keys or seed phrases. Creating a swap only reserves a one-time deposit address; the user sends coins from their own wallet.

## Screenshots

![XSwap app for a crypto swap and crypto bridge, with crypto swap by MCP and crypto swap by API](assets/screenshot-app.png)

The xswap app at [https://xswap.to/](https://xswap.to/) starts a crypto swap or crypto bridge with no account.

![XSwap developer docs for a crypto swap, crypto bridge, crypto swap by MCP, and crypto swap by API](assets/screenshot-developers.png)

Developer docs at [https://xswap.to/developers/](https://xswap.to/developers/) cover a crypto swap by MCP and a crypto swap by API.

## How to Add the XSwap Skill & MCP for a crypto swap or crypto bridge

Pick one path. Each takes under 30 seconds. Install the xswap skill, start a crypto swap by mcp, or start a crypto swap by api.

| Goal | Copy this |
| --- | --- |
| **Add the xswap skill** | `npx skills add sagteam-dev/xswap` |
| **Crypto swap by mcp** / swap by mcp | `claude mcp add --transport http xswap https://xswap.to/mcp` |
| **Crypto swap by api** / swap by api | `curl "https://xswap.to/api/v1/quote?from=btc&to=eth&amount=0.1"` |

Then ask: “Search XSwap for USDT on TRON and quote 0.01 BTC to ETH.”

This repository ships two skills:

| Skill | File | Use |
| --- | --- | --- |
| `xswap` | [`skills/xswap/SKILL.md`](skills/xswap/SKILL.md) | Search, quote, create swaps, track orders, payment links |
| `xswap-quotes` | [`plugin/skills/xswap-quotes/SKILL.md`](plugin/skills/xswap-quotes/SKILL.md) | Read-only currency lookup and quotes |

The hosted MCP server also serves both skills through the MCP Skills extension (`io.modelcontextprotocol/skills`). Clients that support it read `skill://xswap/SKILL.md` and `skill://xswap-quotes/SKILL.md` straight from `https://xswap.to/mcp` with `skills/list` and `resources/read`, with no install. See [Agent Skills from the MCP server](https://xswap.to/developers/#mcp-skills).

### 1. XSwap skill

#### skills.sh / Universal CLI

List what the repository publishes, then install:

```bash
npx skills add sagteam-dev/xswap --list
npx skills add sagteam-dev/xswap
```

Install one skill by name, or the read-only quotes skill from its folder:

```bash
npx skills add sagteam-dev/xswap --skill xswap
npx skills add https://github.com/sagteam-dev/xswap/tree/main/plugin/skills/xswap-quotes
```

`-g` installs for your user account. `-a claude-code` (or `cursor`, `cline`, and other agent ids) targets one client.

#### Claude Code

Marketplace and plugin (installs the skill **and** the hosted MCP server):

```bash
claude plugin marketplace add sagteam-dev/xswap
claude plugin install xswap@xswap
```

In a Claude Code session the same steps are `/plugin marketplace add sagteam-dev/xswap` and `/plugin install xswap@xswap`. The catalog lives in [`.claude-plugin/marketplace.json`](.claude-plugin/marketplace.json).

Skill only, copied into the project:

```bash
mkdir -p .claude/skills/xswap
curl -fsSL https://raw.githubusercontent.com/sagteam-dev/xswap/main/skills/xswap/SKILL.md \
  -o .claude/skills/xswap/SKILL.md
```

From a clone: copy [`skills/xswap/SKILL.md`](skills/xswap/SKILL.md) to `.claude/skills/xswap/SKILL.md`.

#### Cursor

Skill, project scope:

```bash
mkdir -p .cursor/skills/xswap
curl -fsSL https://raw.githubusercontent.com/sagteam-dev/xswap/main/skills/xswap/SKILL.md \
  -o .cursor/skills/xswap/SKILL.md
```

User scope: put the same file at `~/.cursor/skills/xswap/SKILL.md`. Cursor also reads `.agents/skills/` and `~/.agents/skills/`.

MCP, all projects (`~/.cursor/mcp.json`) or this project (`.cursor/mcp.json`):

```json
{ "mcpServers": { "xswap": { "url": "https://xswap.to/mcp" } } }
```

Plugin bundle: this repo’s Cursor plugin manifest is [`.cursor-plugin/plugin.json`](.cursor-plugin/plugin.json). It points at `skills/` and [`.mcp.json`](.mcp.json). To load it locally, copy the repository into `~/.cursor/plugins/local/xswap` (keep `.cursor-plugin/plugin.json` at that folder’s root), then restart Cursor or run **Developer: Reload Window**. Teams can import `https://github.com/sagteam-dev/xswap` from **Dashboard → Plugins & MCPs**.

#### Gemini CLI

The extension manifest is [`gemini-extension.json`](gemini-extension.json). It registers the hosted MCP server.

```bash
gemini extensions install https://github.com/sagteam-dev/xswap
```

Restart the Gemini CLI session after install. Confirm with `gemini extensions list`.

#### Cline / Roo Code

Cline’s install guide for agents is [`llms-install.md`](llms-install.md). One command:

```bash
cline mcp add xswap https://xswap.to/mcp --transport http --yes
```

Cline settings (`cline_mcp_settings.json`):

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

Use `"type": "streamableHttp"` exactly.

Roo Code (`.roo/mcp.json` or **Edit Global MCP**):

```json
{
  "mcpServers": {
    "xswap": {
      "type": "streamable-http",
      "url": "https://xswap.to/mcp"
    }
  }
}
```

Roo Code’s type string is `"streamable-http"` (hyphen).

#### Manual / any AI agent

Drop the skill folder into the agent’s skills directory:

```text
skills/xswap/SKILL.md
```

Or point the agent at the language-model map:

```text
https://xswap.to/llms.txt
```

Raw skill file: [https://raw.githubusercontent.com/sagteam-dev/xswap/main/skills/xswap/SKILL.md](https://raw.githubusercontent.com/sagteam-dev/xswap/main/skills/xswap/SKILL.md)

If MCP tools are missing, the skill tells the agent to call `https://xswap.to/api/v1/` directly.

### 2. Crypto swap by mcp

**Swap by mcp** uses **xswap mcp**, the hosted stateless Streamable HTTP server (v1.1.0), no sign-in: **https://xswap.to/mcp**

Supports MCP protocol **`2026-07-28`** (`server/discover`, no `initialize` handshake) as well as `2025-11-25`, `2025-06-18`, `2025-03-26`, and `2024-11-05`. Tools return both `text` and `structuredContent`.

Tools: `search_currencies`, `get_quote`, `create_swap`, `get_swap_status`, `create_payment_link`, `get_payment_link`.

#### Claude Code

```bash
claude mcp add --transport http xswap https://xswap.to/mcp
```

Ready-made script: [`mcp/configs/claude-code-remote.sh`](mcp/configs/claude-code-remote.sh).

#### Claude Desktop

**Settings → Connectors → Add custom connector** → URL `https://xswap.to/mcp` → no sign-in.

Claude Desktop’s `claude_desktop_config.json` runs local stdio servers. To reach the hosted URL from that file, bridge with `mcp-remote`:

```json
{
  "mcpServers": {
    "xswap": {
      "command": "npx",
      "args": ["-y", "mcp-remote", "https://xswap.to/mcp"]
    }
  }
}
```

Config file locations: macOS `~/Library/Application Support/Claude/claude_desktop_config.json`, Windows `%APPDATA%\Claude\claude_desktop_config.json`. The repo also ships [`mcp/configs/claude-desktop-remote.json`](mcp/configs/claude-desktop-remote.json).

#### Cursor

`~/.cursor/mcp.json` or `.cursor/mcp.json`:

```json
{ "mcpServers": { "xswap": { "url": "https://xswap.to/mcp" } } }
```

File: [`mcp/configs/cursor-remote.json`](mcp/configs/cursor-remote.json).

#### VS Code

`.vscode/mcp.json`:

```json
{ "servers": { "xswap": { "type": "http", "url": "https://xswap.to/mcp" } } }
```

File: [`mcp/configs/vscode-remote.json`](mcp/configs/vscode-remote.json).

#### Windsurf

Open Cascade’s MCP config (`mcp_config.json`). Current default on macOS and Linux: `~/.config/devin/mcp_config.json`. Older installs also use `~/.codeium/windsurf/mcp_config.json`.

```json
{
  "mcpServers": {
    "xswap": {
      "serverUrl": "https://xswap.to/mcp"
    }
  }
}
```

Save, then refresh the MCP panel.

#### Codex CLI

`~/.codex/config.toml`:

```toml
[mcp_servers.xswap]
url = "https://xswap.to/mcp"
```

#### Gemini CLI

`~/.gemini/settings.json`:

```json
{ "mcpServers": { "xswap": { "httpUrl": "https://xswap.to/mcp" } } }
```

#### ChatGPT

Turn on developer mode, then add a custom connector with URL `https://xswap.to/mcp` and no authentication.

#### Cline

```bash
cline mcp add xswap https://xswap.to/mcp --transport http --yes
```

Or paste the Cline JSON from the skill section above.

#### Local stdio MCP

Same six tools, wrapping `https://xswap.to/api/v1/` over stdio:

```bash
cd mcp
npm install
npm test
npm run build
node dist/index.js
```

Point a client at the built file. Replace the path in the local configs:

- Claude Code: [`mcp/configs/claude-code-local.sh`](mcp/configs/claude-code-local.sh)
- Claude Desktop: [`mcp/configs/claude-desktop-local.json`](mcp/configs/claude-desktop-local.json)
- Cursor: [`mcp/configs/cursor-local.json`](mcp/configs/cursor-local.json)
- VS Code: [`mcp/configs/vscode-local.json`](mcp/configs/vscode-local.json)

stdio-to-HTTP bridges (forward local MCP to `https://xswap.to/mcp`):

- npm: [`packages/npm`](packages/npm/) — `node bin/xswap-mcp.js`
- PyPI: [`packages/pypi`](packages/pypi/) — `python -m xswap_mcp`
- Docker: [`packages/docker`](packages/docker/) — `docker run --rm -i xswap-mcp`

See [`mcp/README.md`](mcp/README.md).

### 3. Crypto swap by api, OpenAPI, Payment Links, Telegram

**Swap by api** uses the **xswap api**, the public REST API for this crypto swap and crypto bridge. Base URL: `https://xswap.to/api/v1/`

```bash
curl "https://xswap.to/api/v1/quote?from=btc&to=eth&amount=0.1"
curl "https://xswap.to/api/v1/currencies?q=usdt%20tron&limit=5"
```

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/openapi.json` | Live OpenAPI 3.1 JSON spec |
| `GET` | `/currencies?q=&limit=` | Search network-specific currency ids |
| `GET` | `/quote?from=&to=&amount=` | Floating-rate estimate |
| `POST` | `/swaps` | Create a swap (`depositAddress`, `trackUrl`) |
| `GET` | `/swaps/{id}` | Swap status |
| `POST` | `/payment-links` | Create a payment link |
| `GET` | `/payment-links/{id}` | Public link, or payments with `X-Link-Key` |
| `POST` | `/payment-links/{id}/off` `/on` | Switch a link off or on |

**OpenAPI 3.1:** [https://xswap.to/api/v1/openapi.json](https://xswap.to/api/v1/openapi.json) (live JSON) · [`api/openapi.yaml`](api/openapi.yaml) (repo YAML)

Examples:

```bash
bash api/examples/curl.sh
python3 api/examples/python.py
node --experimental-strip-types api/examples/typescript.ts
```

Rate limits per IP (IPv6 `/56`): 120/min currencies, 30/min quotes and status, 10/hour new swaps, 3/hour and 6/day payment links.

**Payment Links:** anyone can pay a public page at [https://xswap.to/pay/](https://xswap.to/pay/) with a coin they hold. Each payment is a floating-rate swap paid out to the maker’s address.

```bash
curl -X POST "https://xswap.to/api/v1/payment-links" \
  -H "Content-Type: application/json" \
  -d '{"currency":"usdttrc20","address":"TYourTronAddress","amount":"49","title":"Logo design, invoice 12"}'
```

**XSwap app:** swap in the browser at [https://xswap.to/](https://xswap.to/) or in Telegram with [@xswaptoBot](https://t.me/xswaptoBot). Orders from the xswap app follow the same xswap protocol as the xswap api and MCP server.

## Other channels

- xswap app in 15 languages: `en`, `es`, `pt`, `de`, `tr`, `ru`, `uk`, `fa`, `ar`, `ja`, `ko`, `zh`, `th`, `id`, `vi`
- xswap protocol overview: [https://xswap.to/xswap-protocol/](https://xswap.to/xswap-protocol/)
- Support: [@xswap_to](https://t.me/xswap_to)
- Trustpilot: [https://www.trustpilot.com/review/xswap.to](https://www.trustpilot.com/review/xswap.to)

## Directory and registry manifests

This repository includes the files MCP directories, agent skill catalogs, and package registries look for:

- Official MCP Registry: [`server.json`](server.json) (`io.github.sagteam-dev/xswap` and `to.xswap/swap`, remote `https://xswap.to/mcp`)
- Client configs: [`.mcp.json`](.mcp.json), [`mcp.json`](mcp.json)
- Glama: [`glama.json`](glama.json)
- Agent skill: [`skills/xswap/SKILL.md`](skills/xswap/SKILL.md)
- Quotes-only skill: [`plugin/skills/xswap-quotes/SKILL.md`](plugin/skills/xswap-quotes/SKILL.md)
- Claude plugin and marketplace: [`.claude-plugin/`](.claude-plugin/)
- Cursor plugin: [`.cursor-plugin/plugin.json`](.cursor-plugin/plugin.json)
- Agent Plugins / Hermes: [`plugin.json`](plugin.json)
- Gemini CLI: [`gemini-extension.json`](gemini-extension.json)
- Cline install guide: [`llms-install.md`](llms-install.md)
- npm, PyPI, and Docker stdio bridges: [`packages/`](packages/)

## FAQ

**What is a crypto swap by mcp?**  
Connect an assistant to `https://xswap.to/mcp` and quote or create the swap with MCP tools. That path is swap by mcp.

**What is a crypto swap by api?**  
Call `https://xswap.to/api/v1/` over HTTPS. That path is swap by api. No API key.

**What is the crypto swap?**  
A floating-rate exchange of one listed coin for another. No account and no API key. The user sends coins from their own wallet to a one-time deposit address.

**What is the crypto bridge?**  
People often search “crypto bridge” or “cross-chain crypto bridge” when they want coins on another network. On xswap.to that path is a cross-chain swap: send the source coin, receive the destination coin natively. It does not lock and mint a wrapped token. Guide: [https://xswap.to/guides/crypto-bridge-vs-swap/](https://xswap.to/guides/crypto-bridge-vs-swap/).

**What is the xswap skill?**  
The Agent Skill that teaches an assistant how to search listings, quote, create swaps, and manage payment links. Install it with `npx skills add sagteam-dev/xswap`.

**What is xswap mcp?**  
The hosted stateless Streamable HTTP MCP server (v1.1.0) at `https://xswap.to/mcp`. It exposes six tools, supports protocol `2026-07-28` (`server/discover`) through `2024-11-05`, returns `structuredContent`, and needs no sign-in.

**What is the xswap protocol?**  
It is the set of rules every swap follows, from quote to payout, whether the order starts in the xswap app, the Telegram bot, the xswap api, the xswap skill, or xswap mcp. Details: [https://xswap.to/xswap-protocol/](https://xswap.to/xswap-protocol/).

**What is the xswap api?**  
The public REST API at `https://xswap.to/api/v1/` (v1.1.0). No account and no API key. Live OpenAPI 3.1 JSON is at [https://xswap.to/api/v1/openapi.json](https://xswap.to/api/v1/openapi.json) and mirrored in [`api/openapi.yaml`](api/openapi.yaml).

**What is the xswap app?**  
The no-account swap experience on [https://xswap.to/](https://xswap.to/) and in [@xswaptoBot](https://t.me/xswaptoBot). Payment Links live at [https://xswap.to/pay/](https://xswap.to/pay/).

## GitHub Pages

The static SEO site lives in [`docs/`](docs/). [`.github/workflows/pages.yml`](.github/workflows/pages.yml) deploys it on push to `main`.

If the site is not live yet, open **Settings → Pages**, set **Source** to **GitHub Actions**, then re-run the Pages workflow.

## License

[MIT](LICENSE)
