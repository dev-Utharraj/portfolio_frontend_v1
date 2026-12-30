/** Talks to the chatbot service in ../ai-chatbot, which holds the AI key and enforces the limits. */
import { ApiError, request, type RequestOptions } from "@/lib/api/http";
import { CHAT_API_ORIGIN } from "@/lib/config";

export interface Quota {
  limit: number;
  remaining: number;
  /** ISO time. */
  resets_at: string;
  timezone: string;
}

/** An answered question. The token proves to the service that it wrote the answer. */
export interface Exchange {
  question: string;
  answer: string;
  token: string;
}

export interface Reply {
  answer: string;
  token: string;
  quota: Quota;
}

/** The most the service accepts. */
export const MAX_QUESTION_LENGTH = 500;
export const MAX_HISTORY = 5;

// The visitor is recognised by an HttpOnly cookie.
const OPTIONS: RequestOptions = { origin: CHAT_API_ORIGIN, credentials: "include" };

export function getReply(message: string, history: Exchange[]): Promise<Reply> {
  return request<Reply>("/chat/messages", { ...OPTIONS, method: "POST", body: { message, history } });
}

export function getQuota(): Promise<Quota> {
  return request<Quota>("/chat/quota", OPTIONS);
}

export function isDailyLimit(error: unknown): error is ApiError {
  return error instanceof ApiError && error.errors.some(({ field }) => field === "daily_limit");
}
