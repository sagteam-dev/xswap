export const API_BASE_URL = "https://xswap.to/api/v1";
export const MCP_REMOTE_URL = "https://xswap.to/mcp";
export const USER_AGENT = "xswap-mcp-server/1.0.0 (+https://github.com/sagteam-dev/xswap)";

export const PAYMENT_LANGUAGES = [
  "en",
  "es",
  "pt",
  "de",
  "tr",
  "ru",
  "uk",
  "fa",
  "ar",
  "ja",
  "ko",
  "zh",
  "th",
  "id",
  "vi",
] as const;

export type PaymentLanguage = (typeof PAYMENT_LANGUAGES)[number];

export const SWAP_STATUSES = [
  "new",
  "waiting",
  "confirming",
  "exchanging",
  "sending",
  "finished",
  "verifying",
  "failed",
  "refunded",
  "expired",
] as const;

export type SwapStatus = (typeof SWAP_STATUSES)[number];

export interface Currency {
  id: string;
  ticker: string;
  name: string;
  network: string;
  networkName: string;
  tokenContract: string | null;
  hasExtraId: boolean;
  canSend: boolean;
  canReceive: boolean;
}

export interface CurrencyList {
  total: number;
  currencies: Currency[];
}

export interface Quote {
  from: Currency;
  to: Currency;
  amount: string;
  estimatedAmount: string;
  minAmount: string;
  maxAmount: string | null;
  depositFee: string;
  payoutFee: string;
  etaMinutes: string;
  rateType: "floating" | string;
  warnings: string[];
}

export interface SwapOrder {
  id: string;
  from: Currency;
  to: Currency;
  amount: string;
  depositAddress: string;
  depositExtraId: string | null;
  payoutAddress: string;
  payoutExtraId: string | null;
  trackUrl: string;
  warnings: string[];
}

export interface SwapStatusResponse {
  id: string;
  status: SwapStatus | string;
  from: string;
  to: string;
  expectedAmountFrom: string;
  expectedAmountTo: string;
  amountFrom: string | null;
  amountTo: string | null;
  depositAddress: string;
  depositExtraId: string | null;
  payoutAddress: string | null;
  payoutExtraId: string | null;
  depositHash: string | null;
  payoutHash: string | null;
  createdAt: string;
  updatedAt: string;
  trackUrl: string;
  payLink?: boolean;
}

export interface PaymentLinkCreated {
  id: string;
  url: string;
  active: boolean;
  currency: Currency;
  amount: string | null;
  title: string;
  details: string;
  contact: string;
  language: PaymentLanguage | string;
  createdAt: string;
  address: string;
  extraId: string | null;
  key: string;
  manageUrl: string;
}

export interface Payment {
  id: string;
  createdAt: string;
  payWith: string;
  expectedAmount: string;
  status: SwapStatus | string;
  amountSent: string | null;
  amountReceived: string | null;
  trackUrl: string;
}

export interface PaymentLinkPublic {
  id: string;
  url: string;
  active: boolean;
  currency: Currency;
  amount: string | null;
  title: string;
  details: string;
  contact: string;
  language: PaymentLanguage | string;
  createdAt: string;
}

export interface PaymentLinkPrivate extends PaymentLinkPublic {
  address: string;
  extraId: string | null;
  paymentsTotal: number;
  payments: Payment[];
}

export interface ApiErrorBody {
  error: {
    code: string;
    message: string;
    minAmount?: string | null;
    maxAmount?: string | null;
    id?: string;
    [key: string]: unknown;
  };
}

export interface SearchCurrenciesInput {
  query: string;
  limit?: number;
}

export interface QuoteInput {
  from: string;
  to: string;
  amount: string;
}

export interface CreateSwapInput {
  from: string;
  to: string;
  amount: string;
  address: string;
  extraId?: string;
}

export interface CreatePaymentLinkInput {
  currency: string;
  address: string;
  extraId?: string;
  amount?: string;
  title?: string;
  details?: string;
  contact?: string;
  language?: PaymentLanguage;
}
