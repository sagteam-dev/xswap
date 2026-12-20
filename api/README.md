# XSwap REST API

Public JSON API for [xswap.to](https://xswap.to/): `https://xswap.to/api/v1/`.

No account and no API key are required. Full product docs: [https://xswap.to/developers/](https://xswap.to/developers/).

## Spec

Live OpenAPI 3.1 JSON: [`https://xswap.to/api/v1/openapi.json`](https://xswap.to/api/v1/openapi.json) (v1.1.0). Local YAML mirror: [`openapi.yaml`](openapi.yaml) — describes every v1 endpoint, parameter, response schema, error code, and rate limit.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/v1/` | API discovery (includes OpenAPI URL) |
| `GET` | `/api/v1/openapi.json` | Live OpenAPI 3.1 JSON document |
| `GET` | `/api/v1/currencies` | List or search network-specific currency ids |
| `GET` | `/api/v1/quote` | Floating-rate estimate |
| `POST` | `/api/v1/swaps` | Create a swap and get a one-time deposit address |
| `GET` | `/api/v1/swaps/{id}` | Swap status |
| `POST` | `/api/v1/payment-links` | Create a payment link |
| `GET` | `/api/v1/payment-links/{id}` | Public link info, or payments with `X-Link-Key` |
| `POST` | `/api/v1/payment-links/{id}/off` | Switch a link off |
| `POST` | `/api/v1/payment-links/{id}/on` | Switch a link on |

## Examples

Currency search and quotes are safe to run as-is. Creating a swap or payment link needs a wallet address you control.

```bash
bash api/examples/curl.sh
python3 api/examples/python.py
node --experimental-strip-types api/examples/typescript.ts
```

Set `XSWAP_PAYOUT_ADDRESS` and `XSWAP_TRON_ADDRESS` to exercise the write endpoints.
