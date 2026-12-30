import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { HoverGlow } from "@/components/site/motion/HoverGlow";
import { Reveal } from "@/components/site/motion/Reveal";
import { SplitWords } from "@/components/site/motion/SplitWords";
import { PillLink } from "@/components/site/Pill";
import { ProjectCover, projectMeta } from "@/components/site/ProjectCard";
import { CARD, CONTAINER, Prose, SiteMessage, TechnologyList } from "@/components/site/primitives";
import { RefreshButton } from "@/components/site/RefreshButton";
import { Icon, type IconName } from "@/components/ui/Icon";
import { RemoteImage } from "@/components/ui/RemoteImage";
import { Skeleton } from "@/components/ui/feedback";
import { getProject } from "@/lib/api/public-server";
import { cx, resolveAssetUrl } from "@/lib/format";
import type { ProjectMedia } from "@/types/api";

type Props = PageProps<"/projects/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getProject(slug);
  if (!result.ok || !result.data) return { title: "Project" };
  const { title, short_description, thumbnail_url } = result.data;
  const description = short_description ?? undefined;
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      images: thumbnail_url ? [resolveAssetUrl(thumbnail_url)] : undefined,
    },
  };
}

export default function ProjectPage({ params }: Props) {
  return (
    <div className={`${CONTAINER} pt-28 pb-20 lg:pt-32 lg:pb-28`}>
      <Link
        href="/projects"
        className="inline-flex min-h-11 items-center gap-2 text-muted transition-colors hover:text-link"
      >
        <Icon name="arrowLeft" className="size-4.5" />
        All projects
      </Link>
      <Suspense fallback={<ProjectSkeleton />}>
        <ProjectContent params={params} />
      </Suspense>
    </div>
  );
}

async function ProjectContent({ params }: Pick<Props, "params">) {
  const { slug } = await params;
  const result = await getProject(slug);
  if (!result.ok) {
    return (
      <SiteMessage title="This project can’t load right now" action={<RefreshButton />}>
        The content service isn’t responding. Try again in a moment.
      </SiteMessage>
    );
  }
  const project = result.data;
  if (!project) notFound();

  return (
    <article className="mt-6">
      <header className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="min-w-0">
          <Reveal eager as="p" className="mb-2 font-display text-lg font-bold text-link">
            {projectMeta(project)}
          </Reveal>
          <Reveal eager as="h1" variant="text" order={1} className="text-4xl leading-tight font-bold break-words sm:text-5xl lg:text-6xl">
            <SplitWords text={project.title} />
          </Reveal>
          {project.short_description && (
            <Reveal eager as="p" order={3} className="mt-4 max-w-2xl text-lg leading-relaxed text-muted lg:text-xl">
              {project.short_description}
            </Reveal>
          )}
        </div>
        {(project.live_url || project.github_url) && (
          <Reveal eager order={4} className="flex flex-wrap gap-3 lg:justify-end">
            {project.live_url && (
              <PillLink href={resolveAssetUrl(project.live_url)} icon="arrowUpRight" label={`Live demo of ${project.title}`}>
                Live demo
              </PillLink>
            )}
            {project.github_url && (
              <PillLink
                href={resolveAssetUrl(project.github_url)}
                variant="outline"
                icon="github"
                label={`Source code of ${project.title}`}
              >
                Source code
              </PillLink>
            )}
          </Reveal>
        )}
      </header>

      <Reveal eager variant="zoom" order={2} className={cx(CARD, "mt-10 p-3 sm:p-5")}>
        <div className="relative aspect-video overflow-hidden rounded-[0.625rem] bg-sunken lg:aspect-21/9">
          <ProjectCover project={project} priority />
        </div>
      </Reveal>

      {(project.description || project.technologies.length > 0) && (
        <div className={cx("mt-14 grid gap-10", project.description && "lg:grid-cols-[2fr_1fr]")}>
          {project.description && (
            <Reveal className="min-w-0">
              <SubHeading>About the project</SubHeading>
              <Prose text={project.description} className="max-w-3xl text-lg leading-relaxed text-muted" />
            </Reveal>
          )}
          {project.technologies.length > 0 && (
            <Reveal order={1}>
              <SubHeading>Built with</SubHeading>
              <TechnologyList technologies={project.technologies} />
            </Reveal>
          )}
        </div>
      )}

      {(project.problem_statement || project.solution) && (
        <div className="mt-14 grid gap-6 md:auto-cols-fr md:grid-flow-col">
          {project.problem_statement && (
            <Story icon="target" title="The problem" text={project.problem_statement} />
          )}
          {project.solution && <Story icon="lightbulb" title="The solution" text={project.solution} />}
        </div>
      )}

      {project.features.length > 0 && (
        <section className="mt-16">
          <SubHeading>Features</SubHeading>
          <ul className="grid gap-5 md:grid-cols-2">
            {project.features.map((feature, index) => (
              <Reveal
                as="li"
                key={feature.id}
                order={index % 2}
                className="flex gap-4 rounded-[1.25rem] border-2 border-line p-6 transition-colors duration-300 hover:border-primary sm:p-7"
              >
                <Icon name="circleCheck" className="mt-0.5 size-6 text-link" />
                <div className="min-w-0">
                  <h3 className="text-xl font-bold break-words">{feature.feature_title}</h3>
                  {feature.feature_description && (
                    <Prose text={feature.feature_description} className="mt-2 leading-relaxed text-muted" />
                  )}
                </div>
              </Reveal>
            ))}
          </ul>
        </section>
      )}

      {project.media.length > 0 && (
        <section className="mt-16">
          <SubHeading>Gallery</SubHeading>
          <ul className="grid gap-6 md:grid-cols-2">
            {project.media.map((media, index) => (
              <Reveal as="li" key={media.id} order={index % 2}>
                <MediaItem media={media} />
              </Reveal>
            ))}
          </ul>
        </section>
      )}
    </article>
  );
}

function SubHeading({ children }: { children: string }) {
  return <h2 className="mb-5 text-3xl font-bold">{children}</h2>;
}

function Story({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  return (
    <Reveal as="section">
      <HoverGlow className={cx(CARD, "h-full p-7 sm:p-9")}>
        <h2 className="flex items-center gap-4 text-2xl font-bold sm:text-3xl">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-on-primary">
            <Icon name={icon} />
          </span>
          {title}
        </h2>
        <Prose text={text} className="mt-5 leading-relaxed text-muted" />
      </HoverGlow>
    </Reveal>
  );
}

/** `media_type` is free text in the API: images and videos are embedded, the rest is linked. */
function MediaItem({ media }: { media: ProjectMedia }) {
  const url = resolveAssetUrl(media.media_url);
  const label = media.alt_text ?? "";
  if (/video/i.test(media.media_type) && /\.(mp4|webm|ogg)(\?|$)/i.test(url)) {
    return <video src={url} controls preload="metadata" aria-label={label || "Project video"} className="w-full rounded-[1.25rem]" />;
  }
  const link = (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex min-h-14 items-center gap-2 rounded-[1.25rem] bg-surface px-6 transition-colors hover:text-link"
    >
      {label || "Open attachment"}
      <Icon name="arrowUpRight" />
    </a>
  );
  if (!/image|photo|screenshot/i.test(media.media_type)) return link;
  return (
    <figure>
      <div className="relative aspect-video overflow-hidden rounded-[1.25rem] bg-sunken">
        <RemoteImage src={media.media_url} alt={label} className="object-contain!" fallback={link} />
      </div>
    </figure>
  );
}

function ProjectSkeleton() {
  return (
    <div role="status" aria-label="Loading project" className="mt-6 space-y-8">
      <Skeleton className="h-20 max-w-xl" />
      <Skeleton className="aspect-video rounded-[1.25rem]! lg:aspect-21/9" />
      <Skeleton className="h-40 max-w-2xl" />
    </div>
  );
}
