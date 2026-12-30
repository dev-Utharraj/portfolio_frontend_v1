import type { ReactNode } from "react";
import { BrandIcon, type BrandKind } from "@/components/brand/BrandIcon";
import { RemoteImage } from "@/components/ui/RemoteImage";
import { cx, initials } from "@/lib/format";
import type { Profile, SocialLink, Technology } from "@/types/api";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Reveal } from "./motion/Reveal";
import { SplitWords } from "./motion/SplitWords";

export const CONTAINER = "mx-auto w-full max-w-[82rem] px-5 sm:px-8";
export const SECTION = "py-14 md:py-20 lg:py-24";
export const CARD = "rounded-[1.25rem] bg-surface";
export const HEADING = "text-[1.75rem] leading-tight font-bold md:text-4xl lg:text-5xl";

export function SectionHead({
  id,
  as = "h2",
  eyebrow,
  title,
  intro,
  centered = false,
}: {
  /** The heading gets the id "<id>-title". */
  id: string;
  as?: "h1" | "h2";
  eyebrow: string;
  title: string;
  intro?: ReactNode;
  centered?: boolean;
}) {
  const eager = as === "h1";
  return (
    <header className={cx(centered && "text-center")}>
      <Reveal eager={eager} as="p" className="mb-2 font-display font-semibold tracking-[0.08em] text-link uppercase">
        {eyebrow}
      </Reveal>
      <Reveal eager={eager} as={as} variant="text" order={1} id={`${id}-title`} className={HEADING}>
        <SplitWords text={title} />
      </Reveal>
      {intro && (
        <Reveal eager={eager} as="p" order={3} className={cx("mt-3 max-w-xl leading-relaxed text-muted", centered && "mx-auto")}>
          {intro}
        </Reveal>
      )}
    </header>
  );
}

/** Plain text from the API, with its blank lines kept as paragraphs. */
export function Prose({ text, className }: { text: string; className?: string }) {
  return (
    <div className={cx("space-y-4 break-words", className)}>
      {text
        .split(/\n\s*\n/)
        .filter((paragraph) => paragraph.trim())
        .map((paragraph, index) => (
          <p key={index} className="whitespace-pre-line">
            {paragraph.trim()}
          </p>
        ))}
    </div>
  );
}

/** The uploaded icon of a record, or the logo that matches its name. */
export function RecordIcon({
  src,
  name,
  kind,
  className = "size-6",
}: {
  src: string | null;
  name: string;
  kind: BrandKind;
  className?: string;
}) {
  return (
    <span className={cx("relative inline-block shrink-0", className)}>
      <RemoteImage
        src={src}
        alt=""
        className="object-contain!"
        fallback={<BrandIcon name={name} kind={kind} className="size-full" />}
      />
    </span>
  );
}

export function TechnologyList({
  technologies,
  className,
}: {
  technologies: Technology[];
  className?: string;
}) {
  if (technologies.length === 0) return null;
  return (
    <ul className={cx("flex flex-wrap gap-2", className)} aria-label="Technologies">
      {technologies.map((technology) => (
        <li
          key={technology.id}
          className="inline-flex items-center gap-1.5 rounded-full border-2 border-line px-3 py-1 text-sm text-muted"
        >
          <RecordIcon src={technology.icon_url} name={technology.name} kind="technology" className="size-3.5" />
          {technology.name}
        </li>
      ))}
    </ul>
  );
}

export function SocialLinks({ links, className }: { links: SocialLink[]; className?: string }) {
  if (links.length === 0) return null;
  return (
    <ul className={cx("flex flex-wrap gap-2", className)}>
      {links.map((link) => (
        <li key={link.id}>
          <a
            href={link.url}
            {...externalProps(link.url)}
            aria-label={link.platform}
            title={link.platform}
            className="orb size-11"
          >
            <RecordIcon src={link.icon_url} name={link.platform} kind="link" className="size-4.5" />
          </a>
        </li>
      ))}
    </ul>
  );
}

/** mailto: and tel: links must not open a blank tab. */
const externalProps = (url: string) =>
  /^https?:/i.test(url) ? { target: "_blank", rel: "noopener noreferrer" } : {};

export function ContactDetails({ profile, className }: { profile: Profile | null; className?: string }) {
  const details = [
    { icon: "mail", label: "Email", value: profile?.email, href: `mailto:${profile?.email}` },
    { icon: "pin", label: "Location", value: profile?.location },
    { icon: "phone", label: "Phone", value: profile?.phone, href: `tel:${profile?.phone?.replace(/[^\d+]/g, "")}` },
  ] satisfies { icon: IconName; label: string; value?: string | null; href?: string }[];
  const shown = details.filter((detail) => detail.value);
  if (shown.length === 0) return null;

  return (
    <ul className={cx("space-y-4", className)}>
      {shown.map(({ icon, label, value, href }) => (
        <li key={label} className="group flex items-center gap-4">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full border-2 border-line transition-colors duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-on-primary">
            <Icon name={icon} className="size-4.5" />
          </span>
          <span className="min-w-0">
            <span className="block text-sm text-muted">{label}</span>
            {href ? (
              <a href={href} className="inline-block py-0.5 wrap-anywhere transition-colors hover:text-link">
                <BreakableEmail text={value!} />
              </a>
            ) : (
              value
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Lets a long address wrap at the @ instead of in the middle of a word. */
function BreakableEmail({ text }: { text: string }) {
  const [name, domain] = text.split("@");
  if (!domain) return text;
  return (
    <>
      {name}
      <wbr />@{domain}
    </>
  );
}

export function Brand({ name }: { name: string }) {
  return (
    <span className="flex min-w-0 items-center gap-3 font-display text-2xl font-bold">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full rounded-bl-md bg-primary text-lg leading-none text-on-primary"
      >
        {initials(name)}
      </span>
      <span className="truncate">{name}</span>
    </span>
  );
}

/** Replaces the page content when there is nothing to show or it cannot load. */
export function SiteMessage({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="relative isolate flex min-h-[60vh] flex-col items-center justify-center overflow-hidden px-6 py-32 text-center">
      <div aria-hidden="true" className="line-pattern absolute inset-0 -z-10 opacity-20" />
      <h2 className={HEADING}>{title}</h2>
      {children && <p className="mt-3 max-w-md text-muted">{children}</p>}
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
}
