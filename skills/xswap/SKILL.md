---
name: xswap
description: Search 575+ network-specific crypto listings, get floating-rate swap quotes, create no-KYC no-account swaps, track orders, and manage payment links through the hosted XSwap MCP server at https://xswap.to/mcp and the public REST API at https://xswap.to/api/v1/. Use when the user wants to swap coins, compare a quote, or get paid in crypto without an account.
license: MIT
compatibility: Requires network access to https://xswap.to/mcp and https://xswap.to/api/v1/. No API key.
metadata:
  author: xswap.to
  version: "1.0"
---

# XSwap swaps, quotes, and payment links

Use this skill when the user wants to exchange one cryptocurrency for another, check a floating-rate quote, track a swap, or create a payment link.

## Network calls

This skill talks only to xswap.to:

- Hosted MCP: `https://xswap.to/mcp` (Streamable HTTP, no sign-in)
- REST API: `https://xswap.to/api/v1/` (JSON over HTTPS, no API key)

Those calls send the currency ids, amounts, payout addresses, and payment-link details the user asked for. xswap.to never needs a private key or seed phrase. Do not ask the user for either.

If the XSwap MCP tools are already available, prefer them:

| Tool | Use |
| --- | --- |
| `search_currencies` | Find currency ids |
| `get_quote` | Estimate, minimum, maximum, fees, warnings |
| `create_swap` | Create an order after the user confirms |
| `get_swap_status` | Track an order |
| `create_payment_link` | Make a public pay page |
| `get_payment_link` | Read a link; include the private key to list payments |

If the MCP tools are not connected, call the REST API directly and say that the request goes to `https://xswap.to/api/v1/`.

## Currency ids

Each id is one coin on one network. `btc` is Bitcoin, `usdttrc20` is USDT on TRON, `usdterc20` is USDT on Ethereum. A plain symbol such as `usdt` is ambiguous. Search first and confirm the network with the user. Sending on the wrong network can lose funds.

`hasExtraId` means the payout address may need a memo or tag, as with XRP and Stellar. Pass `extraId` when the receiving wallet needs one.

## Swap flow

1. Search currencies and confirm both sides and networks.
2. Get a quote. Rates float. Show `estimatedAmount`, `minAmount`, fees, `etaMinutes`, and any `warnings`. The final amount can differ a little.
3. Confirm the amount and the payout address. The address must be on the `to` network.
4. Create the swap only after that confirmation.
5. Tell the user to send exactly `amount` of the `from` currency, on its network, to `depositAddress`. If `depositExtraId` is set, the deposit must include that memo or tag. Give them `trackUrl`.
6. Follow the order with `get_swap_status`. Statuses: `new`, `waiting`, `confirming`, `exchanging`, `sending`, `finished`, `verifying`, `failed`, `refunded`, `expired`.

Creating a swap only reserves a one-time deposit address. Nothing moves until the user sends coins from their own wallet.

REST equivalents:

- `GET https://xswap.to/api/v1/currencies?q=usdt%20tron`
- `GET https://xswap.to/api/v1/quote?from=btc&to=eth&amount=0.01`
- `POST https://xswap.to/api/v1/swaps` with `from`, `to`, `amount`, `address`, optional `extraId`
- `GET https://xswap.to/api/v1/swaps/{id}`

## Payment links

A payment link is a page at `https://xswap.to/pay/{id}/`. Anyone can pay with a coin they hold. Each payment is a floating-rate swap paid out in the chosen currency, so the amount that arrives is close to the asked amount.

Confirm the currency, network, payout address, and optional amount first. After creation, give the user `url` to share. Keep `key` and `manageUrl` private: the key is returned once and is required to list payments or switch the link off.

REST:

- `POST https://xswap.to/api/v1/payment-links`
- `GET https://xswap.to/api/v1/payment-links/{id}` with optional `X-Link-Key`
- `POST https://xswap.to/api/v1/payment-links/{id}/off` and `/on` with `X-Link-Key`

## Errors and limits

API errors look like `{ "error": { "code", "message" } }`. Common codes: `ambiguous_currency`, `unknown_currency`, `amount_too_small`, `invalid_address`, `rate_limited`.

Per IP: 120/min currency search, 30/min quotes and status, 10/hour new swaps, 3/hour and 6/day payment links.

Support: Telegram `@xswap_to` with the swap id. Docs: https://xswap.to/developers/
