import type { Metadata } from "next";
import { Suspense } from "react";
import { ProjectCard } from "@/components/site/ProjectCard";
import { PillButton, PillLink } from "@/components/site/Pill";
import { CONTAINER, SectionHead, SiteMessage } from "@/components/site/primitives";
import { RefreshButton } from "@/components/site/RefreshButton";
import { Skeleton } from "@/components/ui/feedback";
import { getProjects } from "@/lib/api/public-server";

export const metadata: Metadata = {
  title: "Projects",
  description: "All published projects, searchable by name.",
};

const PAGE_SIZE = 12;
type SearchParams = PageProps<"/projects">["searchParams"];

export default function ProjectsPage({ searchParams }: PageProps<"/projects">) {
  return (
    <div className={`${CONTAINER} pt-32 pb-20 lg:pt-40 lg:pb-28`}>
      <SectionHead centered as="h1" id="projects" eyebrow="Portfolio" title="All projects" />
      <Suspense fallback={<GridSkeleton />}>
        <ProjectResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";

async function ProjectResults({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const search = first(params.search).trim().slice(0, 100);
  const featured = first(params.featured) === "true";
  const page = Math.max(1, Math.min(10_000, Math.trunc(Number(first(params.page))) || 1));

  const result = await getProjects({
    page,
    limit: PAGE_SIZE,
    search: search || undefined,
    is_featured: featured || undefined,
  });

  const pageHref = (target: number) => {
    const query = new URLSearchParams();
    if (search) query.set("search", search);
    if (featured) query.set("featured", "true");
    if (target > 1) query.set("page", String(target));
    return `/projects${query.size ? `?${query}` : ""}`;
  };

  return (
    <>
      <form
        // Remounts when the URL changes, so the inputs follow back and forward navigation.
        key={`${search}|${featured}`}
        action="/projects"
        role="search"
        className="mt-10 flex flex-wrap items-center justify-center gap-4"
      >
        <label htmlFor="project-search" className="sr-only">
          Search projects
        </label>
        <input
          id="project-search"
          type="search"
          name="search"
          defaultValue={search}
          maxLength={100}
          placeholder="Search projects"
          className="field max-w-sm flex-1 basis-56 rounded-full! border-2! px-6! py-2.5!"
        />
        <label className="inline-flex min-h-11 items-center gap-2 font-medium">
          <input
            type="checkbox"
            name="featured"
            value="true"
            defaultChecked={featured}
            className="size-5 accent-primary"
          />
          Featured only
        </label>
        <PillButton type="submit" size="md" icon="search">
          Search
        </PillButton>
      </form>

      {!result.ok ? (
        <SiteMessage title="Projects can’t load right now" action={<RefreshButton />}>
          The content service isn’t responding. Try again in a moment.
        </SiteMessage>
      ) : result.data.items.length === 0 ? (
        <SiteMessage
          title={search || featured || page > 1 ? "No projects match" : "No projects published yet"}
          action={
            (search || featured || page > 1) && (
              <PillLink href="/projects">Show all projects</PillLink>
            )
          }
        >
          {search ? `Nothing found for “${search}”.` : undefined}
        </SiteMessage>
      ) : (
        <>
          <ul className="mt-12 grid gap-6 lg:grid-cols-2">
            {result.data.items.map((project, index) => (
              <li key={project.id} className="min-w-0">
                <ProjectCard project={project} order={index % 2} heading="h2" />
              </li>
            ))}
          </ul>
          {result.data.pagination.total_pages > 1 && (
            <nav aria-label="Pages" className="mt-12 flex items-center justify-center gap-4">
              {page > 1 && (
                <PillLink href={pageHref(page - 1)} variant="outline" size="md" icon="arrowLeft">
                  Previous
                </PillLink>
              )}
              <p className="text-muted">
                Page {page} of {result.data.pagination.total_pages}
              </p>
              {page < result.data.pagination.total_pages && (
                <PillLink href={pageHref(page + 1)} variant="outline" size="md">
                  Next
                </PillLink>
              )}
            </nav>
          )}
        </>
      )}
    </>
  );
}

function GridSkeleton() {
  return (
    <div role="status" aria-label="Loading projects" className="mt-12 grid gap-6 lg:grid-cols-2">
      {[1, 2, 3, 4].map((item) => (
        <Skeleton key={item} className="h-120 rounded-[1.25rem]!" />
      ))}
    </div>
  );
}
