import type { CSSProperties, ReactNode } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import { RemoteImage } from "@/components/ui/RemoteImage";
import { cx, formatDate, formatMonth, formatRange, initials, resolveAssetUrl } from "@/lib/format";
import { skillLevel } from "@/lib/skill-level";
import type {
  Achievement,
  Certification,
  Education,
  Experience,
  Faq,
  Profile,
  ProjectSummary,
  Service,
  Skill,
  SkillCategory,
  Technology,
  Testimonial,
} from "@/types/api";
import { Carousel } from "./Carousel";
import { ContactForm } from "./ContactForm";
import { HighlightList } from "./HighlightList";
import { Counter } from "./motion/Counter";
import { HoverGlow } from "./motion/HoverGlow";
import { Reveal } from "./motion/Reveal";
import { ScrollStatement } from "./motion/ScrollStatement";
import { SplitWords } from "./motion/SplitWords";
import { PillLink } from "./Pill";
import { ProjectCard } from "./ProjectCard";
import { ProjectTabs } from "./ProjectTabs";
import { CARD, CONTAINER, ContactDetails, HEADING, Prose, RecordIcon, SECTION, SectionHead } from "./primitives";

/** Names of the listed skills and technologies are picked out in the main colour. */
export function StatementSection({ text, keywords }: { text: string; keywords: string[] }) {
  const normalize = (word: string) =>
    word.toLowerCase().replace(/[^a-z0-9+#]/g, "").replace(/(.)js$/, "$1");
  const known = new Set(keywords.map(normalize));
  return (
    <section aria-label="Introduction" className={cx(CONTAINER, SECTION)}>
      <div className="mx-auto max-w-6xl">
        <ScrollStatement words={text.split(/\s+/).filter(Boolean).length}>
          <SplitWords text={text} isHighlighted={(word) => known.has(normalize(word))} />
        </ScrollStatement>
      </div>
    </section>
  );
}

const GLASS =
  "rounded-[1.25rem] border border-line bg-(--glass) shadow-[15px_26px_50px_rgb(253_196_72/0.05)] backdrop-blur-[35px]";

export function AboutSection({
  profile,
  projectCount,
  currentJob,
  latestEducation,
}: {
  profile: Profile;
  projectCount: number;
  currentJob?: Experience;
  latestEducation?: Education;
}) {
  const years = profile.years_of_experience;
  const facts = [
    currentJob && {
      icon: "briefcase" as const,
      title: currentJob.job_title,
      text: `${currentJob.company_name}, since ${formatMonth(currentJob.start_date)}`,
    },
    latestEducation && {
      icon: "graduation" as const,
      title: latestEducation.degree,
      text: latestEducation.institution_name,
    },
  ].filter((fact) => !!fact);
  const hasFigures = Boolean(years) || projectCount > 0;
  const title = [profile.professional_title ?? profile.full_name, profile.location && `based in ${profile.location}`]
    .filter(Boolean)
    .join(" ");

  return (
    <section id="about" aria-labelledby="about-title" className={SECTION}>
      <div className={cx(CONTAINER, "grid items-center gap-x-12 gap-y-14", hasFigures && "lg:grid-cols-2")}>
        {hasFigures && (
          <div className="relative isolate pb-4 sm:pr-10 lg:pr-16">
            <div
              aria-hidden="true"
              className="drift absolute top-1/3 -left-4 -z-10 size-52 rounded-full bg-linear-to-t from-transparent to-primary blur-[2px] sm:size-80 lg:size-100"
            />
            {Boolean(years) && (
              <Reveal className={cx(GLASS, "mx-auto max-w-md px-8 py-10 text-center sm:py-14")}>
                <p className="font-display text-[5rem] leading-none font-bold">
                  <Counter value={years!} />
                </p>
                <p className="mt-4 font-display text-[2rem] leading-tight font-bold sm:text-[2.75rem]">
                  {years === 1 ? "Year" : "Years"} of experience
                </p>
              </Reveal>
            )}
            {projectCount > 0 && (
              <Reveal
                order={2}
                className={cx(GLASS, "flex items-center gap-5 p-6 sm:gap-7 sm:p-9", Boolean(years) && "mt-6 sm:ml-16 lg:ml-24")}
              >
                <span className="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-line text-link sm:size-24">
                  <Icon name="projects" className="size-7 sm:size-10" />
                </span>
                <div>
                  <p className="font-display text-3xl font-bold">
                    <Counter value={projectCount} /> {projectCount === 1 ? "project" : "projects"}
                  </p>
                  <p className="mt-1 text-muted">published in this portfolio</p>
                </div>
              </Reveal>
            )}
          </div>
        )}
        <div className="min-w-0">
          <SectionHead id="about" eyebrow="About me" title={title} />
          {profile.about_me && (
            <Reveal order={2}>
              <Prose text={profile.about_me} className="mt-4 leading-relaxed text-muted" />
            </Reveal>
          )}
          {facts.length > 0 && (
            <ul className="mt-10 grid gap-5 sm:grid-cols-2">
              {facts.map((fact, index) => (
                <Reveal as="li" key={fact.icon} order={index + 3}>
                  <HoverGlow className={cx(CARD, "h-full px-6 py-8")}>
                    <div className="flex items-center gap-3.5">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
                        <Icon name={fact.icon} />
                      </span>
                      <h3 className="min-w-0 text-[1.375rem] leading-tight font-bold break-words">{fact.title}</h3>
                    </div>
                    <p className="mt-4 leading-relaxed text-muted">{fact.text}</p>
                  </HoverGlow>
                </Reveal>
              ))}
            </ul>
          )}
          <Reveal order={5} className="mt-10">
            <PillLink href="/#contact">Get in touch</PillLink>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function ResumeColumn({
  id,
  icon,
  title,
  children,
}: {
  id: string;
  icon: IconName;
  title: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="min-w-0">
      <Reveal as="h2" id={`${id}-title`} className="mb-8 flex items-center gap-4 text-3xl font-bold sm:mb-10 sm:text-4xl">
        <Icon name={icon} className="size-8 text-link" />
        {title}
      </Reveal>
      <ol className="space-y-6 sm:space-y-7">{children}</ol>
    </section>
  );
}

function ResumeCard({
  order,
  time,
  title,
  place,
  details,
  badge,
  description,
}: {
  order: number;
  time: string | null;
  title: string;
  place: string;
  details: (string | null)[];
  badge?: string | null;
  description: string | null;
}) {
  const meta = details.filter(Boolean).join(", ");
  return (
    <Reveal as="li" order={order} className={cx(CARD, "corner-glow px-6 py-6 sm:px-8")}>
      {time && (
        <p className="mb-2 flex items-center gap-3 font-display text-lg font-bold text-link sm:text-xl">
          <span aria-hidden="true" className="pulse-dot size-4 shrink-0 rounded-full border-2 border-primary bg-primary bg-clip-content p-0.5" />
          {time}
        </p>
      )}
      <h3 className="text-xl leading-snug font-bold break-words uppercase sm:text-[1.5625rem]">{title}</h3>
      <p className="mt-1.5">{place}</p>
      {meta && <p className="mt-0.5 text-sm text-muted">{meta}</p>}
      {badge && <p className="mt-3 inline-block rounded-full border-2 border-line px-3 py-1 text-sm">{badge}</p>}
      {description && <Prose text={description} className="mt-4 leading-relaxed text-muted" />}
    </Reveal>
  );
}

export function ResumeSection({ experiences, education }: { experiences: Experience[]; education: Education[] }) {
  return (
    <div className={SECTION}>
      <div
        className={cx(
          CONTAINER,
          "grid gap-x-8 gap-y-16",
          experiences.length > 0 && education.length > 0 && "lg:grid-cols-2",
        )}
      >
        {experiences.length > 0 && (
          <ResumeColumn id="experiences" icon="award" title="My experience">
            {experiences.map((job, index) => (
              <ResumeCard
                key={job.id}
                order={Math.min(index, 4)}
                time={formatRange(job.start_date, job.end_date, job.is_current)}
                title={job.job_title}
                place={job.company_name}
                details={[job.employment_type, job.location]}
                description={job.description}
              />
            ))}
          </ResumeColumn>
        )}
        {education.length > 0 && (
          <ResumeColumn id="education" icon="graduation" title="My education">
            {education.map((item, index) => (
              <ResumeCard
                key={item.id}
                order={Math.min(index, 4)}
                time={formatRange(item.start_date, item.end_date, item.is_current)}
                title={item.degree}
                place={item.institution_name}
                details={[item.field_of_study, item.location]}
                badge={item.grade}
                description={item.description}
              />
            ))}
          </ResumeColumn>
        )}
      </div>
    </div>
  );
}

export function SkillsSection({ skills, categories }: { skills: Skill[]; categories: SkillCategory[] }) {
  const known = new Set(categories.map((category) => category.id));
  const groups = [
    ...categories.map((category) => ({
      id: category.id,
      name: category.name,
      description: category.description,
      skills: skills.filter((skill) => skill.category_id === category.id),
    })),
    {
      id: 0,
      name: categories.length > 0 ? "Other skills" : "Skills",
      description: null,
      skills: skills.filter((skill) => skill.category_id === null || !known.has(skill.category_id)),
    },
  ].filter((group) => group.skills.length > 0);
  const longest = Math.max(1, ...skills.map((skill) => skill.years_of_experience ?? 0));

  return (
    <section id="skills" aria-labelledby="skills-title" className={SECTION}>
      <h2 id="skills-title" className="sr-only">
        Skills
      </h2>
      <div className={cx(CONTAINER, "grid gap-x-8 gap-y-14", groups.length > 1 && "lg:grid-cols-2")}>
        {groups.map((group) => {
          const rated = group.skills.flatMap((skill) => {
            const level = skillLevel(skill, longest);
            return level ? [{ skill, ...level }] : [];
          });
          const others = group.skills.filter((skill) => !rated.some((item) => item.skill === skill));
          return (
            <div key={group.id} className="min-w-0">
              <Reveal as="h3" className="flex items-center gap-5 text-[1.75rem] font-bold sm:text-[2rem]">
                {group.name}
                <span aria-hidden="true" className="flex w-20 items-center before:size-1.5 before:rounded-full before:bg-primary after:h-px after:flex-1 after:bg-linear-to-r after:from-primary after:to-transparent" />
              </Reveal>
              {group.description && <p className="mt-2 text-muted">{group.description}</p>}
              {rated.length > 0 && (
                <ul className="mt-7 space-y-7">
                  {rated.map(({ skill, percent, label }, index) => (
                    <Reveal as="li" key={skill.id} order={index}>
                      <div className="mb-3 flex items-center gap-2.5 text-sm tracking-wide">
                        <RecordIcon src={skill.icon_url} name={skill.name} kind="skill" className="size-4.5" />
                        <span className="uppercase">{skill.name}</span>
                        <span className="ml-auto text-right">{label}</span>
                      </div>
                      <div aria-hidden="true" className="h-3 rounded-full bg-surface p-[3px]">
                        <div
                          className="bar-fill h-full rounded-full bg-primary"
                          style={{ "--level": `${percent}%` } as CSSProperties}
                        />
                      </div>
                    </Reveal>
                  ))}
                </ul>
              )}
              {others.length > 0 && (
                <ul className="mt-7 flex flex-wrap gap-3">
                  {others.map((skill, index) => (
                    <Reveal
                      as="li"
                      key={skill.id}
                      order={index}
                      className="flex min-h-12 items-center gap-3 rounded-full border-2 border-line px-5 transition-colors duration-300 hover:border-primary"
                    >
                      <RecordIcon src={skill.icon_url} name={skill.name} kind="skill" className="size-5" />
                      {skill.name}
                      {skill.proficiency_level && <span className="text-sm text-muted">{skill.proficiency_level}</span>}
                    </Reveal>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

const HOME_PROJECTS = 6;

export function ProjectsSection({ projects, total }: { projects: ProjectSummary[]; total: number }) {
  const shown = projects.slice(0, HOME_PROJECTS);
  const tagsOf = (project: ProjectSummary) => project.technologies.map((technology) => technology.name);
  return (
    <section id="projects" aria-labelledby="projects-title" className={cx(SECTION, "relative isolate overflow-hidden")}>
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        <div className="blob drift top-1/4 -right-96 size-[34rem] opacity-20" />
        <div className="blob drift bottom-0 -left-96 size-[34rem] opacity-20 [animation-delay:-7s]" />
      </div>
      <div className={CONTAINER}>
        <div className="mb-10 lg:mb-14">
          <SectionHead centered id="projects" eyebrow="Latest portfolio" title="Projects I’ve worked on" />
        </div>
        <ProjectTabs
          tags={[...new Set(shown.flatMap(tagsOf))]}
          items={shown.map((project, index) => ({
            id: project.id,
            tags: tagsOf(project),
            card: <ProjectCard project={project} order={index % 2} />,
          }))}
        />
        {total > shown.length && (
          <div className="mt-12 flex justify-center">
            <PillLink href="/projects">All {total} projects</PillLink>
          </div>
        )}
      </div>
    </section>
  );
}

const BOX = "rounded-[1.75rem] bg-surface py-14 sm:rounded-[2.5rem] md:py-20 lg:py-24";

export function ServicesSection({ services }: { services: Service[] }) {
  return (
    <section id="services" aria-labelledby="services-title" className={BOX}>
      <div className={CONTAINER}>
        <div className="mb-10 lg:mb-14">
          <SectionHead id="services" eyebrow="My expertise" title="What I can do for you" />
        </div>
        <HighlightList
          items={services.map((service, index) => ({
            id: service.id,
            content: (
              <Reveal
                order={Math.min(index, 4)}
                className="grid items-center gap-x-12 gap-y-5 rounded-[1.25rem] border-2 border-line p-6 sm:p-9 lg:grid-cols-2 lg:px-14 lg:py-11"
              >
                <div className="flex items-center gap-5 sm:gap-6">
                  <span className="flex size-15 shrink-0 items-center justify-center rounded-full border-2 border-line bg-primary text-on-primary transition-colors duration-400 group-data-active/row:bg-transparent group-data-active/row:text-ink sm:size-20">
                    <RecordIcon src={service.icon_url} name={service.title} kind="service" className="size-6 sm:size-8" />
                  </span>
                  <h3 className="min-w-0 text-2xl leading-tight font-bold break-words sm:text-[2rem]">{service.title}</h3>
                </div>
                {service.description && (
                  <Prose
                    text={service.description}
                    className="leading-relaxed text-muted transition-colors duration-400 group-data-active/row:text-ink"
                  />
                )}
              </Reveal>
            ),
          }))}
        />
      </div>
    </section>
  );
}

function Rating({ value }: { value: number }) {
  return (
    <div role="img" aria-label={`Rated ${value} out of 5`} className="flex gap-1.5 text-link">
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= value ? "[&_svg]:fill-current" : "opacity-30"}>
          <Icon name="star" className="size-4.5" />
        </span>
      ))}
    </div>
  );
}

export function TestimonialsSection({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <section id="testimonials" aria-labelledby="testimonials-title" className={SECTION}>
      <div className={cx(CONTAINER, "mb-6")}>
        <SectionHead centered id="testimonials" eyebrow="Testimonials" title="What clients say" />
      </div>
      <Carousel
        label="Testimonials"
        slides={testimonials.map((item) => ({
          id: item.id,
          content: (
            <figure className="relative flex h-full flex-col rounded-[1.25rem] border-2 border-line px-6 pt-16 pb-8 sm:px-12 sm:pt-20 sm:pb-12">
              <span aria-hidden="true" className="absolute -top-10 left-6 flex size-20 items-center justify-center rounded-full border-2 border-line bg-surface sm:left-12">
                <Icon name="quote" className="size-8" />
              </span>
              <figcaption className="flex flex-wrap items-center justify-between gap-4">
                <span className="flex min-w-0 items-center gap-4">
                  <span className="size-16 shrink-0 rounded-full border-2 border-line p-1">
                    <span className="relative flex size-full items-center justify-center overflow-hidden rounded-full bg-primary font-bold text-on-primary">
                      <RemoteImage
                        src={item.client_image_url}
                        alt=""
                        fallback={<span aria-hidden="true">{initials(item.client_name)}</span>}
                      />
                    </span>
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-2xl leading-tight font-bold">{item.client_name}</span>
                    <span className="mt-1 block text-muted">
                      {[item.client_title, item.client_company].filter(Boolean).join(", ")}
                    </span>
                  </span>
                </span>
                {item.rating !== null && <Rating value={item.rating} />}
              </figcaption>
              <blockquote className="mt-6 font-display text-xl leading-relaxed font-medium sm:text-2xl sm:leading-relaxed">
                <Prose text={item.content} />
              </blockquote>
            </figure>
          ),
        }))}
      />
    </section>
  );
}

export function TechnologiesSection({
  id,
  technologies,
  projects,
}: {
  id: string;
  technologies: Technology[];
  projects: ProjectSummary[];
}) {
  const uses = (technology: Technology) =>
    projects.filter((project) => project.technologies.some((item) => item.id === technology.id)).length;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="py-6 lg:px-10 xl:px-16">
      <div className={BOX}>
        <div className={cx(CONTAINER, "grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_1.15fr]")}>
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SectionHead
              id={id}
              eyebrow="My toolkit"
              title="Technologies behind my projects"
              intro="Everything listed here is in use in at least one published project."
            />
          </div>
          <ul className="grid grid-cols-2 gap-4 sm:gap-6">
            {technologies.map((technology, index) => {
              const count = uses(technology);
              return (
                <Reveal
                  as="li"
                  key={technology.id}
                  order={index % 4}
                  className="group relative rounded-[1.25rem] border-2 border-line p-5 transition-colors duration-300 hover:border-primary sm:p-9"
                >
                  <span className="flex size-15 items-center justify-center rounded-full border-2 border-line transition-colors duration-300 group-hover:border-primary group-hover:bg-primary group-hover:text-on-primary sm:size-18">
                    <RecordIcon src={technology.icon_url} name={technology.name} kind="technology" className="size-7 sm:size-8" />
                  </span>
                  <h3 className="mt-5 text-xl font-bold break-words sm:text-2xl">
                    {technology.website_url ? (
                      <a
                        href={technology.website_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="after:absolute after:inset-0 after:rounded-[1.25rem]"
                      >
                        {technology.name}
                      </a>
                    ) : (
                      technology.name
                    )}
                  </h3>
                  <p className="mt-2 text-sm text-muted">
                    {[technology.category, count > 0 && `${count} ${count === 1 ? "project" : "projects"}`]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}

interface Award {
  id: number;
  title: string;
  issuer: string | null;
  date: string | null;
  note?: string | null;
  description: string | null;
  image: string | null;
  link: string | null;
}

function AwardGrid({
  id,
  eyebrow,
  title,
  icon,
  action,
  items,
}: {
  id: string;
  eyebrow: string;
  title: string;
  icon: IconName;
  /** Text of the button for items with a link. */
  action: string;
  items: Award[];
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={SECTION}>
      <div className={CONTAINER}>
        <div className="mb-10 lg:mb-14">
          <SectionHead centered id={id} eyebrow={eyebrow} title={title} />
        </div>
        <ul className="flex flex-wrap justify-center gap-6">
          {items.map((item, index) => (
            <Reveal
              as="li"
              key={item.id}
              order={index % 3}
              className="w-full md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]"
            >
              <HoverGlow className={cx(CARD, "group flex h-full flex-col")}>
                <div className="relative aspect-7/5 overflow-hidden rounded-t-[1.25rem] bg-sunken">
                  <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105">
                    <RemoteImage
                      src={item.image}
                      alt=""
                      fallback={
                        <span className="absolute inset-0 isolate flex items-center justify-center overflow-hidden text-link">
                          <span className="line-pattern absolute inset-0 -z-10 opacity-40" />
                          <Icon name={icon} className="size-20 stroke-1" />
                        </span>
                      }
                    />
                  </div>
                  {item.date && (
                    <p className="absolute top-0 left-0 rounded-br-[0.625rem] bg-surface px-4 py-2 font-display font-bold">
                      {item.date}
                    </p>
                  )}
                </div>
                <div className="flex flex-1 flex-col items-start p-6 sm:p-8">
                  {item.issuer && (
                    <p className="mb-2 flex items-start gap-2 text-sm text-muted">
                      <Icon name="building" className="mt-0.5 size-4" />
                      {item.issuer}
                    </p>
                  )}
                  <h3 className="text-2xl leading-tight font-bold break-words transition-colors duration-300 group-hover:text-link">
                    {item.title}
                  </h3>
                  {item.description && <p className="mt-3 leading-relaxed text-muted">{item.description}</p>}
                  {item.note && <p className="mt-3 text-sm break-words text-muted">{item.note}</p>}
                  {item.link && (
                    <PillLink
                      href={resolveAssetUrl(item.link)}
                      variant="outline"
                      size="md"
                      label={`${action}: ${item.title}`}
                      className="mt-6"
                    >
                      {action}
                    </PillLink>
                  )}
                </div>
              </HoverGlow>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function CertificationsSection({ certifications }: { certifications: Certification[] }) {
  return (
    <AwardGrid
      id="certifications"
      eyebrow="Certifications"
      title="Courses and credentials"
      icon="certificate"
      action="Verify"
      items={certifications.map((item) => ({
        id: item.id,
        title: item.name,
        issuer: item.issuing_organization,
        date: item.issue_date && formatMonth(item.issue_date),
        note: [
          item.expiry_date && `Valid to ${formatMonth(item.expiry_date)}`,
          item.credential_id && `Credential ID: ${item.credential_id}`,
        ]
          .filter(Boolean)
          .join(". "),
        description: item.description,
        image: item.image_url,
        link: item.credential_url,
      }))}
    />
  );
}

export function AchievementsSection({ achievements }: { achievements: Achievement[] }) {
  return (
    <AwardGrid
      id="achievements"
      eyebrow="Achievements"
      title="Awards and recognition"
      icon="trophy"
      action="Learn more"
      items={achievements.map((item) => ({
        id: item.id,
        title: item.title,
        issuer: item.issuer,
        date: item.achievement_date && formatDate(item.achievement_date),
        description: item.description,
        image: item.image_url,
        link: item.url,
      }))}
    />
  );
}

export function FaqSection({ faqs }: { faqs: Faq[] }) {
  return (
    <section id="faqs" aria-labelledby="faqs-title" className={SECTION}>
      <div className={CONTAINER}>
        <div className="mb-10 lg:mb-14">
          <SectionHead centered id="faqs" eyebrow="FAQ" title="Common questions" />
        </div>
        <div className="mx-auto max-w-4xl space-y-4">
          {faqs.map((faq, index) => (
            <Reveal key={faq.id} order={Math.min(index, 4)}>
              <details className={cx(CARD, "faq group")}>
                <summary className="flex list-none items-center justify-between gap-6 px-6 py-5 font-display text-xl font-bold transition-colors group-open:text-link hover:text-link sm:px-8 [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sunken transition-colors duration-300 group-open:bg-primary group-open:text-on-primary">
                    <Icon name="chevronDown" className="size-5 transition-transform duration-300 group-open:rotate-180" />
                  </span>
                </summary>
                <Prose text={faq.answer} className="px-6 pb-6 leading-relaxed text-muted sm:px-8" />
              </details>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ContactSection({ profile }: { profile: Profile | null }) {
  return (
    <section id="contact" aria-labelledby="contact-title" className={SECTION}>
      <div className={CONTAINER}>
        <HoverGlow className={cx(CARD, "px-5 py-10 sm:px-10 lg:px-15 lg:py-20")}>
          <div className="grid items-center gap-x-14 gap-y-12 lg:grid-cols-[5fr_7fr]">
            <div className="min-w-0">
              <Reveal as="h2" variant="text" id="contact-title" className="text-4xl leading-[1.15] font-bold sm:text-5xl xl:text-[3.75rem]">
                <SplitWords text="Let’s build something great" />
              </Reveal>
              <Reveal order={3}>
                <ContactDetails profile={profile} className="mt-8" />
              </Reveal>
            </div>
            <div className="min-w-0">
              <Reveal as="h3" className={cx(HEADING, "mb-6 uppercase")}>
                Get in touch
              </Reveal>
              <ContactForm />
            </div>
          </div>
        </HoverGlow>
      </div>
    </section>
  );
}
