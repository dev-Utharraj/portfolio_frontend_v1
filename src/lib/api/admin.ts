/**
 * Authenticated endpoints. The access token stays in memory only; the refresh token is an HttpOnly
 * cookie the browser sends to /admin/auth. Browser-only module.
 */
import type { Admin, LoginData, TokenData } from "@/types/api";
import { ApiError, request, type RequestOptions } from "./http";

const AUTH = "/admin/auth";
/** Set while a session may exist, so signed-out visitors don't trigger a refresh that must fail. */
const SESSION_HINT = "portfolio-admin-session";

let accessToken: string | null = null;
let refreshing: Promise<void> | null = null;
let onSessionLost: () => void = () => {};

export function setSessionLostHandler(handler: () => void) {
  onSessionLost = handler;
}

export const getAccessToken = () => accessToken;

export function mayHaveSession(): boolean {
  try {
    return localStorage.getItem(SESSION_HINT) === "1";
  } catch {
    return true;
  }
}

function rememberSession(active: boolean) {
  try {
    if (active) localStorage.setItem(SESSION_HINT, "1");
    else localStorage.removeItem(SESSION_HINT);
  } catch {
    // Without storage every visit simply tries to refresh.
  }
}

async function requestNewToken() {
  const load = async () => {
    const data = await request<TokenData>(`${AUTH}/refresh`, {
      method: "POST",
      credentials: "include",
    });
    accessToken = data.access_token;
  };
  // The refresh token changes on every use, so tabs must take turns.
  if (navigator.locks) await navigator.locks.request("portfolio-admin-refresh", load);
  else await load();
}

/** Concurrent callers share one refresh. */
export function refreshSession(): Promise<void> {
  refreshing ??= requestNewToken()
    .catch((error: unknown) => {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        accessToken = null;
        rememberSession(false);
      }
      throw error;
    })
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

/** Sends an authenticated request, renewing an expired access token once. */
export async function adminRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const send = () =>
    request<T>(`/admin${path}`, {
      ...options,
      headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
    });
  try {
    return await send();
  } catch (error) {
    if (!(error instanceof ApiError) || error.status !== 401) throw error;
  }
  try {
    await refreshSession();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) onSessionLost();
    throw error;
  }
  return send();
}

export async function login(email: string, password: string): Promise<Admin> {
  const data = await request<LoginData>(`${AUTH}/login`, {
    method: "POST",
    credentials: "include",
    body: { email, password },
  });
  accessToken = data.access_token;
  rememberSession(true);
  return data.admin;
}

export async function logout(): Promise<void> {
  await request<null>(`${AUTH}/logout`, {
    method: "POST",
    credentials: "include",
    headers: accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined,
  });
  accessToken = null;
  rememberSession(false);
}

export const registerFirstAdmin = (body: { name: string; email: string; password: string }) =>
  request<Admin>(`${AUTH}/register`, { method: "POST", body });

export const getCurrentAdmin = () => adminRequest<Admin>("/auth/me");

export const changePassword = (current_password: string, new_password: string) =>
  adminRequest<null>("/auth/password", {
    method: "PATCH",
    body: { current_password, new_password },
  });
