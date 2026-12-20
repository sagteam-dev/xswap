import { formatToolError } from "./errors.js";
import type { XSwapClient } from "./client.js";
import type {
  CreatePaymentLinkArgs,
  CreateSwapArgs,
  GetPaymentLinkArgs,
  GetQuoteArgs,
  GetSwapStatusArgs,
  SearchCurrenciesArgs,
} from "./schemas.js";

export interface ToolTextResult {
  [key: string]: unknown;
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
}

function ok(data: unknown): ToolTextResult {
  return { content: [{ type: "text", text: JSON.stringify(data, null, 2) }] };
}

function fail(error: unknown): ToolTextResult {
  return { content: [{ type: "text", text: formatToolError(error) }], isError: true };
}

export async function searchCurrencies(
  client: XSwapClient,
  args: SearchCurrenciesArgs,
): Promise<ToolTextResult> {
  try {
    return ok(await client.searchCurrencies({ query: args.query, limit: args.limit ?? 20 }));
  } catch (error) {
    return fail(error);
  }
}

export async function getQuote(client: XSwapClient, args: GetQuoteArgs): Promise<ToolTextResult> {
  try {
    return ok(await client.getQuote(args));
  } catch (error) {
    return fail(error);
  }
}

export async function createSwap(client: XSwapClient, args: CreateSwapArgs): Promise<ToolTextResult> {
  try {
    return ok(await client.createSwap(args));
  } catch (error) {
    return fail(error);
  }
}

export async function getSwapStatus(
  client: XSwapClient,
  args: GetSwapStatusArgs,
): Promise<ToolTextResult> {
  try {
    return ok(await client.getSwapStatus(args.id));
  } catch (error) {
    return fail(error);
  }
}

export async function createPaymentLink(
  client: XSwapClient,
  args: CreatePaymentLinkArgs,
): Promise<ToolTextResult> {
  try {
    return ok(await client.createPaymentLink(args));
  } catch (error) {
    return fail(error);
  }
}

export async function getPaymentLink(
  client: XSwapClient,
  args: GetPaymentLinkArgs,
): Promise<ToolTextResult> {
  try {
    return ok(await client.getPaymentLink(args.id, args.key));
  } catch (error) {
    return fail(error);
  }
}
