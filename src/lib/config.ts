const trimSlash = (value: string) => value.replace(/\/+$/, "");

/** Backend origin as seen by the browser. */
export const API_ORIGIN = trimSlash(process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000");

/** Backend origin for server-side requests. The variable is undefined in the browser. */
export const SERVER_API_ORIGIN = trimSlash(process.env.API_INTERNAL_URL || API_ORIGIN);

/** Origin of the chatbot service as seen by the browser. */
export const CHAT_API_ORIGIN = trimSlash(process.env.NEXT_PUBLIC_CHAT_API_URL || "http://localhost:8001");

export const API_PREFIX = "/api/v1";

export const SITE_URL = trimSlash(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000");
