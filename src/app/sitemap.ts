import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { PORTFOLIO_TAG, getProjects } from "@/lib/api/public-server";
import { SITE_URL } from "@/lib/config";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheTag(PORTFOLIO_TAG);
  cacheLife("minutes");
  const projects = await getProjects({ page: 1, limit: 100 });
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/projects` },
    ...(projects.ok ? projects.data.items : []).map(({ slug }) => ({
      url: `${SITE_URL}/projects/${slug}`,
    })),
  ];
}
