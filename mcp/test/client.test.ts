import { describe, expect, it, vi } from "vitest";
import { XSwapClient } from "../src/client.ts";
import { XSwapApiError } from "../src/errors.ts";
import { btc, eth, jsonResponse, quote } from "./helpers.ts";

describe("XSwapClient", () => {
  it("searches currencies with q and limit", async () => {
    const fetchImpl = vi.fn(async (url: string | URL) => {
      expect(String(url)).toBe("https://xswap.to/api/v1/currencies?q=usdt+tron&limit=5");
      return jsonResponse({
        total: 1,
        currencies: [
          {
            id: "usdttrc20",
            ticker: "USDT",
            name: "Tether (TRC20)",
            network: "trx",
            networkName: "TRON",
            tokenContract: "TR7NHqjeKQxGTCi8q8ZY4pL8otSzgjLj6t",
            hasExtraId: false,
            canSend: true,
            canReceive: true,
          },
        ],
      });
    });

    const client = new XSwapClient({ fetchImpl: fetchImpl as unknown as typeof fetch });
    const result = await client.searchCurrencies({ query: "usdt tron", limit: 5 });
    expect(result.total).toBe(1);
    expect(result.currencies[0]?.id).toBe("usdttrc20");
    expect(fetchImpl).toHaveBeenCalledOnce();
  });

  it("requests a floating-rate quote", async () => {
    const fetchImpl = vi.fn(async (url: string | URL) => {
      expect(String(url)).toBe("https://xswap.to/api/v1/quote?from=btc&to=eth&amount=0.01");
      return jsonResponse(quote);
    });
    const client = new XSwapClient({ fetchImpl: fetchImpl as unknown as typeof fetch });
    const result = await client.getQuote({ from: "btc", to: "eth", amount: "0.01" });
    expect(result.estimatedAmount).toBe("0.294195");
    expect(result.rateType).toBe("floating");
  });

  it("creates a swap with a JSON body", async () => {
    const fetchImpl = vi.fn(async (_url: string | URL, init?: RequestInit) => {
      expect(init?.method).toBe("POST");
      expect(JSON.parse(String(init?.body))).toEqual({
        from: "btc",
        to: "eth",
        amount: "0.01",
        address: "0xabc",
      });
      return jsonResponse(
        {
          id: "a1b2c3d4e5f6a7",
          from: btc,
          to: eth,
          amount: "0.01",
          depositAddress: "bc1qdeposit",
          depositExtraId: null,
          payoutAddress: "0xabc",
          payoutExtraId: null,
          trackUrl: "https://xswap.to/tx/a1b2c3d4e5f6a7/",
          warnings: [],
        },
        201,
      );
    });
    const client = new XSwapClient({ fetchImpl: fetchImpl as unknown as typeof fetch });
    const result = await client.createSwap({
      from: "btc",
      to: "eth",
      amount: "0.01",
      address: "0xabc",
    });
    expect(result.depositAddress).toBe("bc1qdeposit");
  });

  it("reads swap status and encodes the id", async () => {
    const fetchImpl = vi.fn(async (url: string | URL) => {
      expect(String(url)).toBe("https://xswap.to/api/v1/swaps/a1b2c3d4e5f6a7");
      return jsonResponse({ id: "a1b2c3d4e5f6a7", status: "waiting" });
    });
    const client = new XSwapClient({ fetchImpl: fetchImpl as unknown as typeof fetch });
    const result = await client.getSwapStatus("a1b2c3d4e5f6a7");
    expect(result.status).toBe("waiting");
  });

  it("sends X-Link-Key when reading a private payment link", async () => {
    const fetchImpl = vi.fn(async (_url: string | URL, init?: RequestInit) => {
      const headers = new Headers(init?.headers);
      expect(headers.get("X-Link-Key")).toBe("secret-key");
      return jsonResponse({ id: "k3m9x2p7qa", paymentsTotal: 0, payments: [] });
    });
    const client = new XSwapClient({ fetchImpl: fetchImpl as unknown as typeof fetch });
    await client.getPaymentLink("k3m9x2p7qa", "secret-key");
  });

  it("throws a structured API error", async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse(
        {
          error: {
            code: "amount_too_small",
            message: "The minimum for this pair is 0.0000135 BTC.",
            minAmount: "0.0000135",
            maxAmount: null,
          },
        },
        400,
      ),
    );
    const client = new XSwapClient({ fetchImpl: fetchImpl as unknown as typeof fetch });
    await expect(client.getQuote({ from: "btc", to: "eth", amount: "0.0000001" })).rejects.toMatchObject({
      name: "XSwapApiError",
      code: "amount_too_small",
      status: 400,
    } satisfies Partial<XSwapApiError>);
  });

  it("maps rate limits and Retry-After", async () => {
    const fetchImpl = vi.fn(async () =>
      jsonResponse(
        { error: { code: "rate_limited", message: "Too many calls." } },
        429,
        { "Retry-After": "12" },
      ),
    );
    const client = new XSwapClient({ fetchImpl: fetchImpl as unknown as typeof fetch });
    try {
      await client.searchCurrencies({ query: "btc" });
      throw new Error("expected rate limit");
    } catch (error) {
      expect(error).toBeInstanceOf(XSwapApiError);
      expect((error as XSwapApiError).retryAfterSeconds).toBe(12);
    }
  });
});
