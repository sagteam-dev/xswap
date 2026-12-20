import type { ApiErrorBody } from "./types.js";

export class XSwapApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details: ApiErrorBody["error"];
  readonly retryAfterSeconds?: number;

  constructor(status: number, body: ApiErrorBody, retryAfterSeconds?: number) {
    const message = body.error?.message || `XSwap API request failed with HTTP ${status}`;
    super(message);
    this.name = "XSwapApiError";
    this.status = status;
    this.code = body.error?.code || "unavailable";
    this.details = body.error ?? { code: this.code, message };
    this.retryAfterSeconds = retryAfterSeconds;
  }

  toJSON(): Record<string, unknown> {
    return {
      error: this.details,
      httpStatus: this.status,
      ...(this.retryAfterSeconds !== undefined
        ? { retryAfterSeconds: this.retryAfterSeconds }
        : {}),
    };
  }
}

export function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (!value || typeof value !== "object") return false;
  const error = (value as { error?: unknown }).error;
  if (!error || typeof error !== "object") return false;
  const code = (error as { code?: unknown }).code;
  const message = (error as { message?: unknown }).message;
  return typeof code === "string" && typeof message === "string";
}

export function formatToolError(error: unknown): string {
  if (error instanceof XSwapApiError) {
    return JSON.stringify(error.toJSON(), null, 2);
  }
  if (error instanceof Error) {
    return JSON.stringify({ error: { code: "unavailable", message: error.message } }, null, 2);
  }
  return JSON.stringify({ error: { code: "unavailable", message: String(error) } }, null, 2);
}
