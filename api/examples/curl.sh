#!/usr/bin/env bash
# Runnable xswap.to REST API examples. No API key required.
# Creating a swap or payment link uses live rate limits and needs a real payout address.
set -euo pipefail

API="https://xswap.to/api/v1"

echo "== Search currencies =="
curl -sS "$API/currencies?q=usdt%20tron&limit=5"
echo

echo "== Quote BTC -> ETH =="
curl -sS "$API/quote?from=btc&to=eth&amount=0.01"
echo

echo "== Ambiguous symbol (expect ambiguous_currency) =="
curl -sS "$API/quote?from=usdt&to=btc&amount=10"
echo

if [[ "${XSWAP_PAYOUT_ADDRESS:-}" != "" ]]; then
  echo "== Create swap =="
  SWAP_JSON=$(curl -sS -X POST "$API/swaps" \
    -H "Content-Type: application/json" \
    -d "{\"from\":\"btc\",\"to\":\"eth\",\"amount\":\"0.01\",\"address\":\"$XSWAP_PAYOUT_ADDRESS\"}")
  echo "$SWAP_JSON"
  SWAP_ID=$(printf "%s" "$SWAP_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin).get('id',''))")
  if [[ "$SWAP_ID" != "" ]]; then
    echo "== Swap status =="
    curl -sS "$API/swaps/$SWAP_ID"
    echo
  fi
else
  echo "Skip create swap: set XSWAP_PAYOUT_ADDRESS to an Ethereum address you control."
fi

if [[ "${XSWAP_TRON_ADDRESS:-}" != "" ]]; then
  echo "== Create payment link =="
  LINK_JSON=$(curl -sS -X POST "$API/payment-links" \
    -H "Content-Type: application/json" \
    -d "{\"currency\":\"usdttrc20\",\"address\":\"$XSWAP_TRON_ADDRESS\",\"amount\":\"49\",\"title\":\"Logo design, invoice 12\"}")
  echo "$LINK_JSON"
  LINK_ID=$(printf "%s" "$LINK_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin).get('id',''))")
  LINK_KEY=$(printf "%s" "$LINK_JSON" | python3 -c "import sys,json; print(json.load(sys.stdin).get('key',''))")
  if [[ "$LINK_ID" != "" ]]; then
    echo "== Public payment link =="
    curl -sS "$API/payment-links/$LINK_ID"
    echo
    echo "== Private payment link =="
    curl -sS -H "X-Link-Key: $LINK_KEY" "$API/payment-links/$LINK_ID"
    echo
    echo "== Switch link off, then on =="
    curl -sS -X POST -H "X-Link-Key: $LINK_KEY" "$API/payment-links/$LINK_ID/off"
    echo
    curl -sS -X POST -H "X-Link-Key: $LINK_KEY" "$API/payment-links/$LINK_ID/on"
    echo
  fi
else
  echo "Skip payment links: set XSWAP_TRON_ADDRESS to a TRON address you control."
fi
