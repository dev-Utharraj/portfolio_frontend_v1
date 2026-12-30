import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { Suspense } from "react";
import { HeaderBar, SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteTheme } from "@/components/site/SiteTheme";
import { ChatWidget } from "@/features/chat/ChatWidget";
import { getProfile, getSiteSettings, PORTFOLIO_TAG } from "@/lib/api/public-server";
import { SITE_CLASS } from "@/lib/site-fonts";
import { EMPTY_SITE_SETTINGS } from "@/lib/site-settings";
import "../site.css";

export async function generateMetadata(): Promise<Metadata> {
  "use cache";
  cacheTag(PORTFOLIO_TAG);
  cacheLife("minutes");
  const [profileResult, settingsResult] = await Promise.all([getProfile(), getSiteSettings()]);
  const profile = profileResult.ok ? profileResult.data : null;
  const settings = settingsResult.ok ? settingsResult.data : EMPTY_SITE_SETTINGS;

  const siteName = settings.title ?? profile?.full_name ?? "Portfolio";
  const title =
    settings.seoTitle ??
    [siteName, profile?.professional_title].filter(Boolean).join(" – ");
  const description =
    settings.seoDescription ?? settings.description ?? profile?.short_bio ?? undefined;

  return {
    title: { default: title, template: `%s – ${siteName}` },
    description,
    openGraph: { type: "website", siteName, title, description },
  };
}

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <div className={SITE_CLASS}>
      <a
        href="#content"
        className="sr-only z-50 rounded-lg bg-surface px-4 py-3 font-semibold focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <Suspense>
        <SiteTheme />
      </Suspense>
      <Suspense fallback={<HeaderBar name="Portfolio" links={[]} />}>
        <SiteHeader />
      </Suspense>
      <main id="content">{children}</main>
      <Suspense>
        <SiteFooter />
      </Suspense>
      <ChatWidget />
    </div>
  );
}
