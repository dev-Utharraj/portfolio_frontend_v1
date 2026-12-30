import type { CSSProperties } from "react";
import { Icon } from "@/components/ui/Icon";
import { RemoteImage } from "@/components/ui/RemoteImage";
import { formatYears, initials, resolveAssetUrl } from "@/lib/format";
import type { Profile, SocialLink } from "@/types/api";
import { Reveal } from "./motion/Reveal";
import { Typewriter } from "./motion/Typewriter";
import { PillLink } from "./Pill";
import { CONTAINER, SocialLinks } from "./primitives";

/** The portrait stands in an arch, with the job title drawn across it. */
function Portrait({ profile }: { profile: Profile }) {
  const title = profile.professional_title;
  const size = { "--n": Math.max(8, title?.length ?? 0) } as CSSProperties;
  return (
    <div className="@container relative isolate mx-auto w-full max-w-xs sm:max-w-md lg:max-w-none">
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-20 h-[46%] rounded-t-[10rem] bg-linear-to-b from-primary to-transparent" />
      <Reveal eager variant="zoom" order={1} className="relative mx-auto aspect-4/5 w-[74%] overflow-hidden from-sunken to-primary mask-[linear-gradient(#000_62%,transparent_98%)]">
        <RemoteImage
          src={profile.profile_image_url}
          alt={`Portrait of ${profile.full_name}`}
          priority
          fallback={
            <span aria-hidden="true" className="flex size-full items-center justify-center font-display text-8xl font-bold">
              {initials(profile.full_name)}
            </span>
          }
        />
      </Reveal>
      {title && (
        <p aria-hidden="true" style={size} className="hero-word outline-text float absolute inset-x-0 bottom-[17%] text-center [--outline:#fff]">
          {title}
        </p>
      )}
      <Seal
        text={[title, profile.years_of_experience && `${formatYears(profile.years_of_experience)} of experience`]
          .filter(Boolean)
          .join(" • ")}
      />
    </div>
  );
}

/** A slowly turning ring of text. */
function Seal({ text }: { text: string }) {
  if (!text) return null;
  return (
    <div aria-hidden="true" className="absolute -bottom-9 -left-2 size-24 sm:-bottom-12 sm:size-32 lg:-bottom-18 lg:-left-14 lg:size-44">
      <svg viewBox="0 0 200 200" className="spin-slow size-full">
        <circle cx="100" cy="100" r="98" fill="var(--bg)" fillOpacity="0.65" stroke="var(--control)" strokeWidth="2" />
        <path id="seal-ring" d="M100 26a74 74 0 1 1-.01 0" fill="none" />
        <text fill="var(--ink)" fontSize="15" className="uppercase">
          <textPath href="#seal-ring" textLength="455" lengthAdjust="spacing">
            {`${text} • `}
          </textPath>
        </text>
      </svg>
      <Icon name="code" className="absolute inset-0 m-auto size-6 text-link lg:size-9" />
    </div>
  );
}

export function Hero({
  profile,
  roles,
  intro,
  socialLinks,
  hasProjects,
}: {
  profile: Profile;
  /** Typed one after the other. */
  roles: string[];
  intro: string | null;
  socialLinks: SocialLink[];
  hasProjects: boolean;
}) {
  return (
    <section className="relative isolate overflow-hidden">
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="blob drift -top-16 -left-72 size-[38rem] opacity-20" />
        <div className="blob drift -top-16 -right-72 size-[38rem] opacity-20 [animation-delay:-7s]" />
        {/* The fade needs its own element, since the pattern is itself a mask. */}
        <div className="absolute inset-y-0 left-0 w-full max-w-3xl mask-r-from-50% opacity-25">
          <div className="line-pattern size-full" />
        </div>
        <div className="absolute inset-x-0 bottom-0 h-48 bg-linear-to-b from-transparent to-bg" />
      </div>
      <div className={`${CONTAINER} grid items-center gap-x-12 gap-y-14 pt-28 pb-16 lg:min-h-[min(100svh,58rem)] lg:grid-cols-2 lg:pb-20`}>
        <div className="min-w-0 lg:order-first">
          <Reveal eager as="p" order={1} className="mb-2 font-display text-lg font-bold tracking-[0.25em] text-link uppercase">
            I am
          </Reveal>
          <Reveal eager as="h1" order={2} className="text-4xl leading-[1.3] font-bold break-words sm:text-[2.75rem] xl:text-[3.375rem]">
            {profile.full_name}
            {roles.length > 0 && (
              <>
                <span className="sr-only">, </span>
                {/* The hidden longest role reserves the height, so typing never moves the page. */}
                <span className="grid text-link *:col-start-1 *:row-start-1">
                  <span aria-hidden="true" className="invisible">
                    {roles.reduce((a, b) => (b.length > a.length ? b : a))}|
                  </span>
                  <span>
                    <Typewriter phrases={roles} />
                  </span>
                </span>
              </>
            )}
          </Reveal>
          {intro && (
            <Reveal eager as="p" order={3} className="mt-4 max-w-xl text-lg leading-[1.7] whitespace-pre-line text-muted lg:text-xl lg:leading-[1.7]">
              {intro}
            </Reveal>
          )}
          <Reveal eager order={4} className="mt-9 flex flex-wrap gap-3">
            <PillLink href={hasProjects ? "/#projects" : "/#contact"}>
              {hasProjects ? "See my projects" : "Get in touch"}
            </PillLink>
            {profile.resume_url && (
              <PillLink href={resolveAssetUrl(profile.resume_url)} variant="outline" icon="download">
                Resume
              </PillLink>
            )}
          </Reveal>
          {socialLinks.length > 0 && (
            <Reveal eager order={5} className="mt-10 lg:mt-14">
              <p className="mb-3">Find me on</p>
              <SocialLinks links={socialLinks} />
            </Reveal>
          )}
        </div>
        <div className="order-first min-w-0 lg:order-last">
          <Portrait profile={profile} />
        </div>
      </div>
    </section>
  );
}
