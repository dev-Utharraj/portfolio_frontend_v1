import { API_ORIGIN, API_PREFIX } from "@/lib/config";
import type { ApiEnvelope, ApiFieldError } from "@/types/api";

export type QueryValue = string | number | boolean | null | undefined;
export type Query = Record<string, QueryValue>;

/** Any failed request. `status` is 0 when the server could not be reached. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly errors: ApiFieldError[] = [],
    readonly retryAfter: number | null = null,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  query?: Query;
  /** Serialised as JSON unless it is FormData. */
  body?: unknown;
  origin?: string;
}

function buildUrl(origin: string, path: string, query?: Query): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }
  const search = params.toString();
  return `${origin}${API_PREFIX}${path}${search ? `?${search}` : ""}`;
}

/** Sends one request and unwraps the `{ success, message, data }` envelope. */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { query, body, origin = API_ORIGIN, headers, ...init } = options;
  const finalHeaders = new Headers(headers);
  let payload: BodyInit | undefined;
  if (body instanceof FormData) {
    payload = body;
  } else if (body !== undefined) {
    payload = JSON.stringify(body);
    finalHeaders.set("Content-Type", "application/json");
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(origin, path, query), {
      ...init,
      headers: finalHeaders,
      body: payload,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }

  if (response.status === 204) return undefined as T;

  const envelope = (await response.json().catch(() => null)) as ApiEnvelope<T> | null;
  if (!response.ok || !envelope?.success) {
    const retryAfter = Number(response.headers.get("Retry-After"));
    throw new ApiError(
      envelope?.message ?? `The server returned an unexpected response (${response.status}).`,
      response.status,
      envelope?.errors ?? [],
      retryAfter > 0 ? retryAfter : null,
    );
  }
  return envelope.data;
}

/** A sentence that is safe to show to people. */
export function describeError(error: unknown): string {
  if (error instanceof ApiError) {
    if (error.status === 429) {
      return error.retryAfter
        ? `Too many attempts. Try again in ${formatWait(error.retryAfter)}.`
        : "Too many attempts. Wait a little, then try again.";
    }
    if (error.status === 503) return "The service is temporarily unavailable. Try again shortly.";
    return error.message;
  }
  return "Something went wrong. Try again.";
}

function formatWait(seconds: number): string {
  if (seconds < 60) return `${seconds} second${seconds === 1 ? "" : "s"}`;
  const minutes = Math.ceil(seconds / 60);
  return `${minutes} minute${minutes === 1 ? "" : "s"}`;
}
