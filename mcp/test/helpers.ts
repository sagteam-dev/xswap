export function jsonResponse(body: unknown, status = 200, headers: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...headers },
  });
}

export const btc = {
  id: "btc",
  ticker: "BTC",
  name: "Bitcoin",
  network: "btc",
  networkName: "Bitcoin",
  tokenContract: null,
  hasExtraId: false,
  canSend: true,
  canReceive: true,
};

export const eth = {
  id: "eth",
  ticker: "ETH",
  name: "Ethereum",
  network: "eth",
  networkName: "Ethereum",
  tokenContract: null,
  hasExtraId: false,
  canSend: true,
  canReceive: true,
};

export const quote = {
  from: btc,
  to: eth,
  amount: "0.01",
  estimatedAmount: "0.294195",
  minAmount: "0.0000135",
  maxAmount: null,
  depositFee: "0.0000072",
  payoutFee: "0.00006",
  etaMinutes: "1-15",
  rateType: "floating",
  warnings: [],
};
