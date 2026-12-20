import { XSwapApiError, isApiErrorBody } from "./errors.js";
import {
  API_BASE_URL,
  USER_AGENT,
  type CreatePaymentLinkInput,
  type CreateSwapInput,
  type CurrencyList,
  type PaymentLinkCreated,
  type PaymentLinkPrivate,
  type PaymentLinkPublic,
  type Quote,
  type QuoteInput,
  type SearchCurrenciesInput,
  type SwapOrder,
  type SwapStatusResponse,
} from "./types.js";

export interface XSwapClientOptions {
  baseUrl?: string;
  fetchImpl?: typeof fetch;
  userAgent?: string;
}

export class XSwapClient {
  readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;
  private readonly userAgent: string;

  constructor(options: XSwapClientOptions = {}) {
    this.baseUrl = (options.baseUrl ?? API_BASE_URL).replace(/\/$/, "");
    this.fetchImpl = options.fetchImpl ?? fetch;
    this.userAgent = options.userAgent ?? USER_AGENT;
  }

  searchCurrencies(input: SearchCurrenciesInput): Promise<CurrencyList> {
    const params = new URLSearchParams();
    params.set("q", input.query);
    if (input.limit !== undefined) params.set("limit", String(input.limit));
    return this.request<CurrencyList>("GET", `/currencies?${params.toString()}`);
  }

  getQuote(input: QuoteInput): Promise<Quote> {
    const params = new URLSearchParams({
      from: input.from,
      to: input.to,
      amount: input.amount,
    });
    return this.request<Quote>("GET", `/quote?${params.toString()}`);
  }

  createSwap(input: CreateSwapInput): Promise<SwapOrder> {
    return this.request<SwapOrder>("POST", "/swaps", { body: input });
  }

  getSwapStatus(id: string): Promise<SwapStatusResponse> {
    return this.request<SwapStatusResponse>("GET", `/swaps/${encodeURIComponent(id)}`);
  }

  createPaymentLink(input: CreatePaymentLinkInput): Promise<PaymentLinkCreated> {
    return this.request<PaymentLinkCreated>("POST", "/payment-links", { body: input });
  }

  getPaymentLink(id: string, key?: string): Promise<PaymentLinkPublic | PaymentLinkPrivate> {
    const headers = key ? { "X-Link-Key": key } : undefined;
    return this.request<PaymentLinkPublic | PaymentLinkPrivate>(
      "GET",
      `/payment-links/${encodeURIComponent(id)}`,
      { headers },
    );
  }

  private async request<T>(
    method: "GET" | "POST",
    path: string,
    options: { body?: unknown; headers?: Record<string, string> } = {},
  ): Promise<T> {
    const headers: Record<string, string> = {
      Accept: "application/json",
      "User-Agent": this.userAgent,
      ...options.headers,
    };
    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
    }

    let response: Response;
    try {
      response = await this.fetchImpl(`${this.baseUrl}${path}`, {
        method,
        headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : "Network request failed";
      throw new XSwapApiError(503, {
        error: { code: "unavailable", message: `Could not reach xswap.to: ${message}` },
      });
    }

    const retryAfter = parseRetryAfter(response.headers.get("Retry-After"));
    const text = await response.text();
    const parsed = parseJson(text);

    if (!response.ok) {
      if (isApiErrorBody(parsed)) {
        throw new XSwapApiError(response.status, parsed, retryAfter);
      }
      throw new XSwapApiError(
        response.status,
        {
          error: {
            code: response.status === 429 ? "rate_limited" : "unavailable",
            message: text || `XSwap API returned HTTP ${response.status}`,
          },
        },
        retryAfter,
      );
    }

    if (parsed === undefined) {
      throw new XSwapApiError(502, {
        error: { code: "upstream_error", message: "XSwap API returned a non-JSON response." },
      });
    }

    return parsed as T;
  }
}

function parseJson(text: string): unknown {
  if (!text) return undefined;
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}

function parseRetryAfter(value: string | null): number | undefined {
  if (!value) return undefined;
  const seconds = Number(value);
  return Number.isFinite(seconds) ? seconds : undefined;
}
