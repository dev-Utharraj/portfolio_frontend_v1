import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import { RemoteImage } from "@/components/ui/RemoteImage";
import { cx, formatRange, humanize, resolveAssetUrl } from "@/lib/format";
import type { ProjectSummary } from "@/types/api";
import { Reveal } from "./motion/Reveal";
import { PillFace } from "./Pill";
import { CARD, TechnologyList } from "./primitives";

/** The thumbnail, or a panel with the project's name when it has none. */
export function ProjectCover({
  project,
  priority,
}: {
  project: Pick<ProjectSummary, "title" | "thumbnail_url">;
  priority?: boolean;
}) {
  return (
    <RemoteImage
      src={project.thumbnail_url}
      alt=""
      priority={priority}
      // Thumbnails can be logos as well as screenshots, so they are never cropped.
      className="object-contain!"
      fallback={
        <span
          aria-hidden="true"
          className="absolute inset-0 isolate flex items-center justify-center overflow-hidden bg-linear-to-br from-sunken to-bg p-[8%]"
        >
          <span className="line-pattern absolute inset-0 -z-10 opacity-40" />
          <span className="blob -right-1/4 -bottom-1/3 -z-10 size-3/4 opacity-50 blur-3xl!" />
          <span className="outline-text text-center font-display text-[clamp(2.25rem,5vw,4.25rem)] leading-none font-bold text-balance">
            {project.title}
          </span>
        </span>
      }
    />
  );
}

export const projectMeta = (project: ProjectSummary) =>
  [humanize(project.project_status), formatRange(project.start_date, project.end_date)]
    .filter(Boolean)
    .join(", ");

function RoundLink({ href, icon, label }: { href: string; icon: IconName; label: string }) {
  return (
    <a
      href={resolveAssetUrl(href)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="orb relative z-10 size-12"
    >
      <Icon name={icon} className="size-4.5" />
    </a>
  );
}

/** The title link covers the card; the demo and code links sit above it. */
export function ProjectCard({
  project,
  order = 0,
  heading: Heading = "h3",
}: {
  project: ProjectSummary;
  order?: number;
  heading?: "h2" | "h3";
}) {
  return (
    <Reveal as="article" order={order} className={cx(CARD, "group relative flex h-full flex-col p-4 sm:p-5")}>
      <div className="relative aspect-16/10 overflow-hidden rounded-[0.625rem] bg-sunken">
        <div className="absolute inset-0 transition-transform duration-700 ease-out group-hover:scale-105">
          <ProjectCover project={project} />
        </div>
      </div>
      <div className="flex flex-1 flex-wrap items-end justify-between gap-x-4 gap-y-5 pt-5 pb-1">
        <div className="min-w-0 flex-1 basis-60 self-start">
          <Heading className="text-2xl leading-tight font-bold break-words sm:text-[1.75rem]">
            <Link
              href={`/projects/${project.slug}`}
              className="transition-colors duration-300 group-hover:text-link after:absolute after:inset-0 after:rounded-[1.25rem]"
            >
              {project.title}
            </Link>
          </Heading>
          <p className="mt-1 text-sm text-muted">{projectMeta(project)}</p>
          {project.short_description && (
            <p className="mt-3 line-clamp-3 text-muted">{project.short_description}</p>
          )}
          <TechnologyList technologies={project.technologies} className="mt-4" />
        </div>
        <div className="flex items-center gap-2">
          {project.live_url && (
            <RoundLink href={project.live_url} icon="arrowUpRight" label={`Live demo of ${project.title}`} />
          )}
          {project.github_url && (
            <RoundLink href={project.github_url} icon="github" label={`Source code of ${project.title}`} />
          )}
          <PillFace>View project</PillFace>
        </div>
      </div>
    </Reveal>
  );
}
