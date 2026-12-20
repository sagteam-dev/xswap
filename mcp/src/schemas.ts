import * as z from "zod/v4";
import { PAYMENT_LANGUAGES } from "./types.js";

const decimalAmount = z
  .string()
  .regex(/^(?:0|[1-9]\d*)(?:\.\d+)?$/, "Amount must be a positive decimal string like \"0.05\".")
  .describe('Amount as a decimal string, for example "0.05".');

export const searchCurrenciesSchema = z.object({
  query: z
    .string()
    .min(1)
    .describe('Symbol, name or network, for example "usdt", "usdt tron" or "solana".'),
  limit: z
    .number()
    .int()
    .min(1)
    .max(50)
    .optional()
    .describe("Most results to return."),
});

export const getQuoteSchema = z.object({
  from: z
    .string()
    .min(1)
    .describe("Currency to send. Currency id from search_currencies, for example btc, eth or usdttrc20."),
  to: z
    .string()
    .min(1)
    .describe("Currency to receive. Currency id from search_currencies, for example btc, eth or usdttrc20."),
  amount: decimalAmount.describe('Amount of the from currency, as a decimal like "0.05".'),
});

export const createSwapSchema = z.object({
  from: z
    .string()
    .min(1)
    .describe("Currency to send. Currency id from search_currencies, for example btc, eth or usdttrc20."),
  to: z
    .string()
    .min(1)
    .describe("Currency to receive. Currency id from search_currencies, for example btc, eth or usdttrc20."),
  amount: decimalAmount.describe(
    'Amount of the from currency the user will send, as a decimal like "0.05".',
  ),
  address: z
    .string()
    .min(1)
    .describe("The user's wallet address that receives the to currency. It must be on the to currency's network."),
  extraId: z
    .string()
    .min(1)
    .optional()
    .describe(
      "Memo or tag for the payout address. Only when the receiving wallet needs one, such as an exchange account with a deposit tag.",
    ),
});

export const getSwapStatusSchema = z.object({
  id: z.string().min(1).describe("Swap id that create_swap returned."),
});

export const createPaymentLinkSchema = z.object({
  currency: z
    .string()
    .min(1)
    .describe("Currency the user receives. Currency id from search_currencies, for example btc, eth or usdttrc20."),
  address: z
    .string()
    .min(1)
    .describe("The user's wallet address that receives every payment. It must be on the currency's network."),
  extraId: z
    .string()
    .min(1)
    .optional()
    .describe("Memo or tag for the payout address, only when the receiving wallet needs one."),
  amount: decimalAmount
    .optional()
    .describe('Amount of currency each payment should bring, as a decimal like "49". Leave out to let the payer type the amount.'),
  title: z
    .string()
    .max(80)
    .optional()
    .describe('What the payment is for, one line up to 80 characters, for example "Logo design, invoice 12".'),
  details: z
    .string()
    .max(500)
    .optional()
    .describe("Optional details for the payer, up to 500 characters on up to 10 lines."),
  contact: z
    .string()
    .optional()
    .describe("Optional contact shown to payers: the user's Telegram username (@name) or email."),
  language: z
    .enum(PAYMENT_LANGUAGES)
    .optional()
    .describe("Language of the payment page when shared."),
});

export const getPaymentLinkSchema = z.object({
  id: z.string().min(1).describe("Payment link id, the 10 characters after /pay/ in its url."),
  key: z.string().min(1).optional().describe("Optional private key of the link, to see its payments."),
});

export type SearchCurrenciesArgs = z.infer<typeof searchCurrenciesSchema>;
export type GetQuoteArgs = z.infer<typeof getQuoteSchema>;
export type CreateSwapArgs = z.infer<typeof createSwapSchema>;
export type GetSwapStatusArgs = z.infer<typeof getSwapStatusSchema>;
export type CreatePaymentLinkArgs = z.infer<typeof createPaymentLinkSchema>;
export type GetPaymentLinkArgs = z.infer<typeof getPaymentLinkSchema>;
