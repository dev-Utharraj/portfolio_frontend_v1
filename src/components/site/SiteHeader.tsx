import Link from "next/link";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { getSiteSettings } from "@/lib/api/public-server";
import { loadPortfolio, visibleSections } from "@/lib/portfolio-sections";
import type { Profile, SocialLink } from "@/types/api";
import { HeaderFrame, type NavLink } from "./HeaderFrame";
import { Brand, ContactDetails, SocialLinks } from "./primitives";
import { SideMenu } from "./SideMenu";

export async function SiteHeader() {
  const [portfolio, settings] = await Promise.all([loadPortfolio(), getSiteSettings()]);
  const name = (settings.ok && settings.data.title) || portfolio.profile?.full_name || "Portfolio";
  const links = visibleSections(portfolio)
    .filter((section) => section.primary)
    .map(({ id, label }) => ({ id, label }));
  return (
    <HeaderBar
      name={name}
      links={[...links, { id: "contact", label: "Contact" }]}
      profile={portfolio.profile}
      socialLinks={portfolio.socialLinks}
    />
  );
}

export function HeaderBar({
  name,
  links,
  profile = null,
  socialLinks = [],
}: {
  name: string;
  links: NavLink[];
  profile?: Profile | null;
  socialLinks?: SocialLink[];
}) {
  return (
    <HeaderFrame
      links={links}
      brand={
        <Link href="/" className="min-w-0">
          <Brand name={name} />
        </Link>
      }
      actions={
        <>
          <SocialLinks links={socialLinks.slice(0, 4)} className="hidden md:flex" />
          <ThemeToggle className="orb size-11! rounded-full!" />
          <SideMenu name={name} links={links}>
            <ContactDetails profile={profile} />
            <SocialLinks links={socialLinks} className="mt-8" />
          </SideMenu>
        </>
      }
    />
  );
}
