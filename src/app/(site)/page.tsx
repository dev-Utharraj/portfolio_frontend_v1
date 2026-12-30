import { Suspense } from "react";
import { Hero } from "@/components/site/Hero";
import { CONTAINER, SiteMessage } from "@/components/site/primitives";
import { RefreshButton } from "@/components/site/RefreshButton";
import {
  AboutSection,
  AchievementsSection,
  CertificationsSection,
  ContactSection,
  FaqSection,
  ProjectsSection,
  ResumeSection,
  ServicesSection,
  SkillsSection,
  StatementSection,
  TechnologiesSection,
  TestimonialsSection,
} from "@/components/site/sections";
import { Skeleton } from "@/components/ui/feedback";
import { hasAbout, loadPortfolio } from "@/lib/portfolio-sections";

export default function HomePage() {
  return (
    <Suspense fallback={<HomeSkeleton />}>
      <HomeContent />
    </Suspense>
  );
}

/** The first sentence opens the page; the rest becomes the large statement below it. */
function splitBio(bio: string | null): [first: string | null, rest: string | null] {
  if (!bio) return [null, null];
  const text = bio.trim();
  const end = /[.!?](?=\s+\p{Lu})/u.exec(text);
  if (!end) return [text, null];
  return [text.slice(0, end.index + 1), text.slice(end.index + 1).trim()];
}

async function HomeContent() {
  const portfolio = await loadPortfolio();
  const { profile, projects, skills, technologies, experiences, education } = portfolio;

  if (portfolio.unavailable) {
    return (
      <SiteMessage title="The portfolio can’t load right now" action={<RefreshButton />}>
        The content service isn’t responding. It’s usually back within a minute.
      </SiteMessage>
    );
  }

  const [intro, statement] = splitBio(profile?.short_bio ?? null);
  const currentJob = experiences.find((job) => job.is_current);
  const roles = [...new Set([profile?.professional_title, currentJob?.job_title])].filter((role) => !!role);

  return (
    <>
      {profile ? (
        <Hero
          profile={profile}
          roles={roles as string[]}
          intro={intro}
          socialLinks={portfolio.socialLinks}
          hasProjects={projects.length > 0}
        />
      ) : (
        <SiteMessage title="This portfolio is being set up">
          The introduction hasn’t been published yet. You can still send a message below.
        </SiteMessage>
      )}
      {portfolio.failures > 0 && (
        <div className={`${CONTAINER} mt-8`}>
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[1.25rem] bg-surface p-5">
            <p role="status">Some sections couldn’t load.</p>
            <RefreshButton />
          </div>
        </div>
      )}
      {statement && (
        <StatementSection
          text={statement}
          keywords={[...skills, ...technologies].map((item) => item.name)}
        />
      )}
      {profile && hasAbout(portfolio) && (
        <AboutSection
          profile={profile}
          projectCount={portfolio.projectCount}
          currentJob={currentJob}
          latestEducation={education[0]}
        />
      )}
      {(experiences.length > 0 || education.length > 0) && (
        <ResumeSection experiences={experiences} education={education} />
      )}
      {skills.length > 0 && <SkillsSection skills={skills} categories={portfolio.categories} />}
      {projects.length > 0 && <ProjectsSection projects={projects} total={portfolio.projectCount} />}
      {portfolio.services.length > 0 && <ServicesSection services={portfolio.services} />}
      {portfolio.testimonials.length > 0 && (
        <TestimonialsSection testimonials={portfolio.testimonials} />
      )}
      {technologies.length > 0 && (
        <TechnologiesSection
          // Without skills, this is where the "Skills" link in the navigation leads.
          id={skills.length > 0 ? "technologies" : "skills"}
          technologies={technologies}
          projects={projects}
        />
      )}
      {portfolio.certifications.length > 0 && (
        <CertificationsSection certifications={portfolio.certifications} />
      )}
      {portfolio.achievements.length > 0 && (
        <AchievementsSection achievements={portfolio.achievements} />
      )}
      {portfolio.faqs.length > 0 && <FaqSection faqs={portfolio.faqs} />}
      <ContactSection profile={profile} />
    </>
  );
}

function HomeSkeleton() {
  return (
    <div role="status" aria-label="Loading portfolio" className={`${CONTAINER} pt-32 pb-24`}>
      <div className="grid items-center gap-12 lg:min-h-[36rem] lg:grid-cols-2">
        <div className="space-y-5">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-14 max-w-md" />
          <Skeleton className="h-14 max-w-sm" />
          <Skeleton className="h-28 max-w-lg" />
          <Skeleton className="h-15 w-48 rounded-full!" />
        </div>
        <Skeleton className="order-first mx-auto h-96 w-full max-w-sm rounded-t-full! lg:order-last lg:h-[32rem]" />
      </div>
    </div>
  );
}
