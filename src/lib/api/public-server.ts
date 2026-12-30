import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { SERVER_API_ORIGIN } from "@/lib/config";
import { parseSiteSettings, type SiteSettings } from "@/lib/site-settings";
import type { Paginated, Profile, ProjectDetail, ProjectSummary } from "@/types/api";
import { ApiError, request, type Query } from "./http";
import { listAll, type PublicCollections } from "./public";

/** Every cached public read carries this tag; the admin expires it after each change. */
export const PORTFOLIO_TAG = "portfolio";

export type Result<T> = { ok: true; data: T } | { ok: false };

const FRESH = { stale: 300, revalidate: 60, expire: 86_400 };
const FAILED = { stale: 30, revalidate: 1, expire: 60 };

/**
 * Failures are returned, not thrown, so one broken endpoint cannot take the page down. They are
 * kept only for seconds, which also keeps them out of the prerendered HTML.
 */
async function settle<T>(load: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await load() };
  } catch (error) {
    console.error("Portfolio API request failed:", error instanceof Error ? error.message : error);
    return { ok: false };
  }
}

const origin = SERVER_API_ORIGIN;

export async function getProfile(): Promise<Result<Profile | null>> {
  "use cache";
  cacheTag(PORTFOLIO_TAG);
  const result = await settle(() => orNull(request<Profile>("/portfolio/profile", { origin })));
  cacheLife(result.ok ? FRESH : FAILED);
  return result;
}

export async function getSiteSettings(): Promise<Result<SiteSettings>> {
  "use cache";
  cacheTag(PORTFOLIO_TAG);
  const result = await settle(async () =>
    parseSiteSettings(await request<Record<string, unknown>>("/portfolio/settings", { origin })),
  );
  cacheLife(result.ok ? FRESH : FAILED);
  return result;
}

export async function getCollection<K extends keyof PublicCollections>(
  name: K,
): Promise<Result<PublicCollections[K][]>> {
  "use cache";
  cacheTag(PORTFOLIO_TAG);
  const result = await settle(() => listAll<PublicCollections[K]>(name, { origin }));
  cacheLife(result.ok ? FRESH : FAILED);
  return result;
}

export async function getProjects(query: Query): Promise<Result<Paginated<ProjectSummary>>> {
  "use cache";
  cacheTag(PORTFOLIO_TAG);
  const result = await settle(() =>
    request<Paginated<ProjectSummary>>("/portfolio/projects", { origin, query }),
  );
  cacheLife(result.ok ? FRESH : FAILED);
  return result;
}

export async function getProject(slug: string): Promise<Result<ProjectDetail | null>> {
  "use cache";
  cacheTag(PORTFOLIO_TAG);
  const result = await settle(() =>
    orNull(
      request<ProjectDetail>(`/portfolio/projects/${encodeURIComponent(slug)}`, { origin }),
      // A slug that breaks the slug format cannot exist either.
      [404, 422],
    ),
  );
  cacheLife(result.ok ? FRESH : FAILED);
  return result;
}

async function orNull<T>(promise: Promise<T>, statuses = [404]): Promise<T | null> {
  try {
    return await promise;
  } catch (error) {
    if (error instanceof ApiError && statuses.includes(error.status)) return null;
    throw error;
  }
}
