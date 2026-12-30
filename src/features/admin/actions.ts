"use server";

import { updateTag } from "next/cache";
import { PORTFOLIO_TAG } from "@/lib/api/public-server";
import { request } from "@/lib/api/http";
import { SERVER_API_ORIGIN } from "@/lib/config";

/**
 * Makes a content change visible on the public site at once. Server actions are public endpoints,
 * so the caller has to prove it is the administrator.
 */
export async function publishChanges(accessToken: string): Promise<void> {
  if (typeof accessToken !== "string" || !accessToken) return;
  await request("/admin/auth/me", {
    origin: SERVER_API_ORIGIN,
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
  });
  updateTag(PORTFOLIO_TAG);
}
