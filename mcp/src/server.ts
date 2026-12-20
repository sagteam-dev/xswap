import { McpServer } from "@modelcontextprotocol/server";
import { XSwapClient, type XSwapClientOptions } from "./client.js";
import {
  createPaymentLinkSchema,
  createSwapSchema,
  getPaymentLinkSchema,
  getQuoteSchema,
  getSwapStatusSchema,
  searchCurrenciesSchema,
} from "./schemas.js";
import {
  createPaymentLink,
  createSwap,
  getPaymentLink,
  getQuote,
  getSwapStatus,
  searchCurrencies,
} from "./tools.js";

export const SERVER_NAME = "xswap";
export const SERVER_VERSION = "1.0.0";

export const SERVER_INSTRUCTIONS =
  "xswap.to swaps one cryptocurrency for another at a floating market rate through its exchange partner. " +
  "Steps: search_currencies to get currency ids (each id is one coin on one network), get_quote for the estimate and the minimum, " +
  "create_swap once the user has confirmed both currencies and networks, the amount and the payout address, then the user sends the deposit from their own wallet and get_swap_status follows the order. " +
  "xswap.to never needs private keys or seed phrases. The final amount can differ a little from the quote. " +
  "To get paid instead, create_payment_link makes a link that anyone can pay with a coin they hold, paid out in the chosen currency; get_payment_link with the private key lists its payments.";

export function createServer(options: XSwapClientOptions = {}): McpServer {
  const client = new XSwapClient(options);
  const server = new McpServer(
    {
      name: SERVER_NAME,
      title: "xswap.to",
      version: SERVER_VERSION,
      websiteUrl: "https://xswap.to/developers/",
    },
    { instructions: SERVER_INSTRUCTIONS },
  );

  server.registerTool(
    "search_currencies",
    {
      title: "Search currencies",
      description:
        "Find coins and tokens by symbol, name or network and get their currency ids. Each id is one coin on one network: usdttrc20 is USDT on TRON, usdterc20 is USDT on Ethereum. Use the ids in get_quote and create_swap.",
      inputSchema: searchCurrenciesSchema,
      annotations: { readOnlyHint: true, openWorldHint: false },
    },
    async (args) => searchCurrencies(client, args),
  );

  server.registerTool(
    "get_quote",
    {
      title: "Get a swap quote",
      description:
        "Estimate how much the user receives for sending an amount, with the minimum and maximum for the pair. Network fees are already taken out of estimatedAmount. The rate floats, so the result is an estimate, not a promise. Show any warnings to the user.",
      inputSchema: getQuoteSchema,
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async (args) => getQuote(client, args),
  );

  server.registerTool(
    "create_swap",
    {
      title: "Create a swap",
      description:
        "Create a swap order and get a one-time deposit address. Nothing moves until the user sends the deposit from their own wallet. Before calling, confirm with the user both currencies and their networks, the amount and the payout address. Afterwards tell the user to send exactly amount of the from currency, on its network, to depositAddress, to add depositExtraId as the memo or tag when it is set, and to keep trackUrl. Show any warnings to the user.",
      inputSchema: createSwapSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async (args) => createSwap(client, args),
  );

  server.registerTool(
    "get_swap_status",
    {
      title: "Get swap status",
      description:
        "Current status of a swap by its id. Statuses: new, waiting (no deposit seen yet), confirming, exchanging, sending, finished, failed, refunded, verifying (paused for a check), expired.",
      inputSchema: getSwapStatusSchema,
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async (args) => getSwapStatus(client, args),
  );

  server.registerTool(
    "create_payment_link",
    {
      title: "Create a payment link",
      description:
        "Make a payment link for the user: a page at url where anyone can pay with a coin they hold. Each payment is a swap at a floating rate, paid out in currency to address, so the amount that arrives is close to amount, not exact. Before calling, confirm with the user the currency and its network, the payout address and the amount. Afterwards give the user url to share with payers, and manageUrl (or key) privately: it is shown only once and is the only way to see payments or switch the link off. title, details and contact are shown to payers as plain text and must not contain web links.",
      inputSchema: createPaymentLinkSchema,
      annotations: {
        readOnlyHint: false,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async (args) => createPaymentLink(client, args),
  );

  server.registerTool(
    "get_payment_link",
    {
      title: "Get a payment link",
      description:
        "A payment link by its id. With the private key that create_payment_link returned, it also lists the newest payments with their status (waiting, confirming, exchanging, sending, finished, failed, refunded, verifying, expired) and the amount received. A payment is received when its status is finished.",
      inputSchema: getPaymentLinkSchema,
      annotations: { readOnlyHint: true, openWorldHint: true },
    },
    async (args) => getPaymentLink(client, args),
  );

  return server;
}
