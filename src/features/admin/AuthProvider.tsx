"use client";

import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import {
  getCurrentAdmin,
  login,
  logout,
  mayHaveSession,
  refreshSession,
  setSessionLostHandler,
} from "@/lib/api/admin";
import { ApiError, describeError } from "@/lib/api/http";
import type { Admin } from "@/types/api";

type AuthState =
  | { status: "loading" }
  | { status: "signed-out"; expired: boolean }
  | { status: "unreachable"; message: string }
  | { status: "signed-in"; admin: Admin };

interface Auth {
  state: AuthState;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  retry: () => void;
}

const AuthContext = createContext<Auth | null>(null);

async function restoreSession(): Promise<AuthState> {
  if (!mayHaveSession()) return { status: "signed-out", expired: false };
  try {
    await refreshSession();
    return { status: "signed-in", admin: await getCurrentAdmin() };
  } catch (error) {
    if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
      return { status: "signed-out", expired: true };
    }
    return { status: "unreachable", message: describeError(error) };
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ status: "loading" });

  useEffect(() => {
    let active = true;
    setSessionLostHandler(() => setState({ status: "signed-out", expired: true }));
    restoreSession().then((next) => {
      if (active) setState(next);
    });
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setState({ status: "signed-in", admin: await login(email, password) });
  }, []);

  const signOut = useCallback(async () => {
    await logout();
    // A full page load clears everything the admin pages still hold in memory.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/admin/login");
  }, []);

  const retry = useCallback(() => {
    setState({ status: "loading" });
    restoreSession().then(setState);
  }, []);

  return <AuthContext value={{ state, signIn, signOut, retry }}>{children}</AuthContext>;
}

export function useAuth(): Auth {
  const auth = use(AuthContext);
  if (!auth) throw new Error("useAuth must be used inside AuthProvider");
  return auth;
}
