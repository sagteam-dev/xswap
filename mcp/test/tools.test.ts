import { describe, expect, it, vi } from "vitest";
import { XSwapClient } from "../src/client.ts";
import {
  createPaymentLink,
  createSwap,
  getPaymentLink,
  getQuote,
  getSwapStatus,
  searchCurrencies,
} from "../src/tools.ts";
import { jsonResponse, quote } from "./helpers.ts";

function clientWith(fetchImpl: typeof fetch): XSwapClient {
  return new XSwapClient({ fetchImpl });
}

describe("MCP tool handlers", () => {
  it("returns currency search JSON", async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse({ total: 1, currencies: [{ id: "btc" }] }),
    ) as unknown as typeof fetch;
    const result = await searchCurrencies(clientWith(fetchImpl), { query: "btc" });
    expect(result.isError).toBeUndefined();
    expect(JSON.parse(result.content[0]!.text).currencies[0].id).toBe("btc");
  });

  it("defaults search limit to 20", async () => {
    const fetchImpl = vi.fn(async (url: string | URL) => {
      expect(String(url)).toContain("limit=20");
      return jsonResponse({ total: 0, currencies: [] });
    }) as unknown as typeof fetch;
    await searchCurrencies(clientWith(fetchImpl), { query: "btc" });
  });

  it("returns a quote", async () => {
    const fetchImpl = vi.fn(async () => jsonResponse(quote)) as unknown as typeof fetch;
    const result = await getQuote(clientWith(fetchImpl), { from: "btc", to: "eth", amount: "0.01" });
    expect(JSON.parse(result.content[0]!.text).estimatedAmount).toBe("0.294195");
  });

  it("surfaces API errors as tool errors", async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse(
        { error: { code: "ambiguous_currency", message: "USDT is listed on several networks." } },
        400,
      ),
    ) as unknown as typeof fetch;
    const result = await getQuote(clientWith(fetchImpl), { from: "usdt", to: "btc", amount: "10" });
    expect(result.isError).toBe(true);
    expect(JSON.parse(result.content[0]!.text).error.code).toBe("ambiguous_currency");
  });

  it("creates a swap and a payment link", async () => {
    const fetchImpl = vi.fn(async (url: string | URL) => {
      if (String(url).endsWith("/swaps")) {
        return jsonResponse({ id: "swap1", depositAddress: "bc1q" }, 201);
      }
      return jsonResponse({ id: "link1", url: "https://xswap.to/pay/link1/", key: "k" }, 201);
    }) as unknown as typeof fetch;
    const client = clientWith(fetchImpl);
    const swap = await createSwap(client, {
      from: "btc",
      to: "eth",
      amount: "0.01",
      address: "0xabc",
    });
    const link = await createPaymentLink(client, {
      currency: "usdttrc20",
      address: "TYourTronAddress",
      amount: "49",
    });
    expect(JSON.parse(swap.content[0]!.text).id).toBe("swap1");
    expect(JSON.parse(link.content[0]!.text).key).toBe("k");
  });

  it("reads swap status and payment links", async () => {
    const fetchImpl = vi.fn(async (url: string | URL) => {
      if (String(url).includes("/swaps/")) return jsonResponse({ id: "swap1", status: "finished" });
      return jsonResponse({ id: "link1", active: true });
    }) as unknown as typeof fetch;
    const client = clientWith(fetchImpl);
    const status = await getSwapStatus(client, { id: "swap1" });
    const link = await getPaymentLink(client, { id: "link1" });
    expect(JSON.parse(status.content[0]!.text).status).toBe("finished");
    expect(JSON.parse(link.content[0]!.text).active).toBe(true);
  });
});
