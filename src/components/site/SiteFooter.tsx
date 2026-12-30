import Link from "next/link";
import { Markdown } from "@/features/chat/Markdown";
import { getSiteSettings } from "@/lib/api/public-server";
import { resolveAssetUrl } from "@/lib/format";
import { loadPortfolio, visibleSections } from "@/lib/portfolio-sections";
import { Reveal } from "./motion/Reveal";
import { PillLink } from "./Pill";
import { Brand, CONTAINER, ContactDetails, SocialLinks } from "./primitives";

/**
 * Splits the `footer_text` setting (Markdown) between the column beside the links and the bar below.
 * A "Quick links" list in it is dropped, since the footer lists the real links under that heading.
 */
function splitFooterText(text: string): { main: string; bar: string[] } {
  const paragraphs = text.split(/\r?\n\s*\r?\n/).map((part) => part.trim()).filter(Boolean);
  const links = paragraphs.findIndex((part) => /^\W*quick links/i.test(part));
  if (links >= 0) {
    // The list can follow its heading in the same paragraph or in the next one.
    const isList = /^[-*+]\s/.test(paragraphs[links + 1] ?? "");
    return { main: paragraphs.slice(0, links).join("\n\n"), bar: paragraphs.slice(links + (isList ? 2 : 1)) };
  }
  const isLegal = (part: string) => /©|\(c\)|copyright/i.test(part);
  return {
    main: paragraphs.filter((part) => !isLegal(part)).join("\n\n"),
    bar: paragraphs.filter(isLegal),
  };
}

export async function SiteFooter() {
  const [portfolio, settings] = await Promise.all([loadPortfolio(), getSiteSettings()]);
  const { profile, socialLinks } = portfolio;
  const site = settings.ok ? settings.data : null;
  const name = site?.title ?? profile?.full_name ?? "Portfolio";
  const { main, bar } = splitFooterText(site?.footerText ?? "");
  const links = [...visibleSections(portfolio), { id: "contact", label: "Contact" }];
  const heading = "mb-5 text-2xl font-bold";

  return (
    <footer className="bg-surface pt-16 lg:pt-24">
      <div className={CONTAINER}>
        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.3fr_1.5fr]">
          <div className="min-w-0">
            <Brand name={name} />
            <div className="mt-6 leading-relaxed text-muted">
              {main ? <Markdown text={main} /> : profile?.professional_title}
            </div>
            <SocialLinks links={socialLinks} className="mt-6" />
          </div>
          <nav aria-label="Footer" className="min-w-0">
            <h2 className={heading}>Quick links</h2>
            <ul className="space-y-1">
              {links.map((link) => (
                <li key={link.id}>
                  <Link
                    href={`/#${link.id}`}
                    className="inline-flex min-h-9 items-center bg-linear-to-r from-primary to-primary bg-size-[0_1px] bg-position-[0_85%] bg-no-repeat transition-[background-size,color] duration-300 hover:bg-size-[100%_1px] hover:text-link"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="min-w-0">
            <h2 className={heading}>Contact</h2>
            <ContactDetails profile={profile} />
          </div>
          {profile?.resume_url && (
            <Reveal className="min-w-0 self-start rounded-[1.25rem] border-2 border-line p-7 sm:p-9">
              <h2 className="text-2xl font-bold">Resume</h2>
              <p className="mt-2 mb-6 leading-relaxed text-muted">
                My experience, education and skills in one document.
              </p>
              <PillLink href={resolveAssetUrl(profile.resume_url)} size="md" icon="download">
                Download
              </PillLink>
            </Reveal>
          )}
        </div>
        {/* The space on the right keeps the text clear of the chat button. */}
        <div className="mt-14 flex flex-wrap items-center gap-x-10 gap-y-2 border-t-2 border-line pt-7 pr-20 pb-10 text-sm text-muted">
          {bar.length > 0 ? bar.map((part) => <Markdown key={part} text={part} />) : <p>{name}</p>}
        </div>
      </div>
    </footer>
  );
}
