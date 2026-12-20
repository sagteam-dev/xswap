/**
 * Runnable xswap.to REST examples for Node.js 20+.
 *
 *   node --experimental-strip-types api/examples/typescript.ts
 *
 * Optional env:
 *   XSWAP_PAYOUT_ADDRESS  Ethereum address you control (creates a live swap)
 *   XSWAP_TRON_ADDRESS    TRON address you control (creates a live payment link)
 */

const API = "https://xswap.to/api/v1";

type ApiError = { error: { code: string; message: string } };

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...init.headers,
    },
  });
  const body = (await response.json()) as T | ApiError;
  if (!response.ok) {
    throw new Error(JSON.stringify(body));
  }
  return body as T;
}

async function main(): Promise<void> {
  const currencies = await request<{ total: number; currencies: Array<{ id: string }> }>(
    "/currencies?q=usdt%20tron&limit=5",
  );
  console.log("currencies", currencies);

  const quote = await request<Record<string, unknown>>("/quote?from=btc&to=eth&amount=0.01");
  console.log("quote", quote);

  const payout = process.env.XSWAP_PAYOUT_ADDRESS;
  if (payout) {
    const swap = await request<{ id: string; depositAddress: string; trackUrl: string }>("/swaps", {
      method: "POST",
      body: JSON.stringify({ from: "btc", to: "eth", amount: "0.01", address: payout }),
    });
    console.log("swap", swap);
    const status = await request<Record<string, unknown>>(`/swaps/${swap.id}`);
    console.log("status", status);
  } else {
    console.log("Skip create swap: set XSWAP_PAYOUT_ADDRESS.");
  }

  const tron = process.env.XSWAP_TRON_ADDRESS;
  if (tron) {
    const link = await request<{ id: string; url: string; key: string; manageUrl: string }>(
      "/payment-links",
      {
        method: "POST",
        body: JSON.stringify({
          currency: "usdttrc20",
          address: tron,
          amount: "49",
          title: "Logo design, invoice 12",
        }),
      },
    );
    console.log("payment link", { id: link.id, url: link.url, manageUrl: link.manageUrl });
    const publicView = await request<Record<string, unknown>>(`/payment-links/${link.id}`);
    console.log("public link", publicView);
    const privateView = await request<Record<string, unknown>>(`/payment-links/${link.id}`, {
      headers: { "X-Link-Key": link.key },
    });
    console.log("private link", privateView);
    await request(`/payment-links/${link.id}/off`, {
      method: "POST",
      headers: { "X-Link-Key": link.key },
    });
    await request(`/payment-links/${link.id}/on`, {
      method: "POST",
      headers: { "X-Link-Key": link.key },
    });
  } else {
    console.log("Skip payment links: set XSWAP_TRON_ADDRESS.");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
