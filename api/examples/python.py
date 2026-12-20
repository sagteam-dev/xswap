#!/usr/bin/env python3
"""Runnable xswap.to REST examples. Standard library only.

Optional env:
  XSWAP_PAYOUT_ADDRESS  Ethereum address you control (creates a live swap)
  XSWAP_TRON_ADDRESS    TRON address you control (creates a live payment link)
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.parse
import urllib.request

API = "https://xswap.to/api/v1"


def request(path: str, method: str = "GET", body: dict | None = None, headers: dict | None = None):
    data = None if body is None else json.dumps(body).encode("utf-8")
    req = urllib.request.Request(
        f"{API}{path}",
        data=data,
        method=method,
        headers={
            "Accept": "application/json",
            **({"Content-Type": "application/json"} if body is not None else {}),
            **(headers or {}),
        },
    )
    try:
        with urllib.request.urlopen(req) as response:
            return json.load(response)
    except urllib.error.HTTPError as error:
        payload = error.read().decode("utf-8")
        raise SystemExit(f"HTTP {error.code}: {payload}") from error


def main() -> None:
    query = urllib.parse.urlencode({"q": "usdt tron", "limit": 5})
    print("currencies", json.dumps(request(f"/currencies?{query}"), indent=2))

    quote_query = urllib.parse.urlencode({"from": "btc", "to": "eth", "amount": "0.01"})
    print("quote", json.dumps(request(f"/quote?{quote_query}"), indent=2))

    payout = os.environ.get("XSWAP_PAYOUT_ADDRESS")
    if payout:
        swap = request(
            "/swaps",
            method="POST",
            body={"from": "btc", "to": "eth", "amount": "0.01", "address": payout},
        )
        print("swap", json.dumps(swap, indent=2))
        print("status", json.dumps(request(f"/swaps/{swap['id']}"), indent=2))
    else:
        print("Skip create swap: set XSWAP_PAYOUT_ADDRESS.")

    tron = os.environ.get("XSWAP_TRON_ADDRESS")
    if tron:
        link = request(
            "/payment-links",
            method="POST",
            body={
                "currency": "usdttrc20",
                "address": tron,
                "amount": "49",
                "title": "Logo design, invoice 12",
            },
        )
        print("payment link", json.dumps({k: link[k] for k in ("id", "url", "manageUrl")}, indent=2))
        print("public", json.dumps(request(f"/payment-links/{link['id']}"), indent=2))
        print(
            "private",
            json.dumps(
                request(f"/payment-links/{link['id']}", headers={"X-Link-Key": link["key"]}),
                indent=2,
            ),
        )
        request(f"/payment-links/{link['id']}/off", method="POST", headers={"X-Link-Key": link["key"]})
        request(f"/payment-links/{link['id']}/on", method="POST", headers={"X-Link-Key": link["key"]})
    else:
        print("Skip payment links: set XSWAP_TRON_ADDRESS.")


if __name__ == "__main__":
    main()
