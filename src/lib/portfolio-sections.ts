import { getCollection, getProfile, getProjects } from "@/lib/api/public-server";
import type { AreaName } from "./areas";
import type { ProjectSummary } from "@/types/api";

/** Everything the home page shows. Reads are cached, so the header and footer share them. */
export async function loadPortfolio() {
  const [
    profile,
    projects,
    skills,
    categories,
    technologies,
    experiences,
    education,
    certifications,
    achievements,
    services,
    testimonials,
    faqs,
    socialLinks,
  ] = await Promise.all([
    getProfile(),
    getProjects({ page: 1, limit: 100 }),
    getCollection("skills"),
    getCollection("skill-categories"),
    getCollection("technologies"),
    getCollection("experiences"),
    getCollection("education"),
    getCollection("certifications"),
    getCollection("achievements"),
    getCollection("services"),
    getCollection("testimonials"),
    getCollection("faqs"),
    getCollection("social-links"),
  ]);

  const results = [
    profile,
    projects,
    skills,
    categories,
    technologies,
    experiences,
    education,
    certifications,
    achievements,
    services,
    testimonials,
    faqs,
    socialLinks,
  ];
  const failures = results.filter((result) => !result.ok).length;

  return {
    failures,
    unavailable: failures === results.length,
    profile: profile.ok ? profile.data : null,
    projects: projects.ok ? featuredFirst(projects.data.items) : [],
    projectCount: projects.ok ? projects.data.pagination.total_items : 0,
    skills: skills.ok ? skills.data : [],
    categories: categories.ok ? categories.data : [],
    technologies: technologies.ok ? technologies.data : [],
    experiences: experiences.ok ? experiences.data : [],
    education: education.ok ? education.data : [],
    certifications: certifications.ok ? certifications.data : [],
    achievements: achievements.ok ? achievements.data : [],
    services: services.ok ? services.data : [],
    testimonials: testimonials.ok ? testimonials.data : [],
    faqs: faqs.ok ? faqs.data : [],
    socialLinks: socialLinks.ok ? socialLinks.data : [],
  };
}

export type Portfolio = Awaited<ReturnType<typeof loadPortfolio>>;

function featuredFirst(projects: ProjectSummary[]) {
  return [...projects].sort((a, b) => Number(b.is_featured) - Number(a.is_featured));
}

export interface SectionLink {
  id: AreaName | "about";
  label: string;
  /** Shown in the header as well as the footer. */
  primary: boolean;
}

/**
 * The sections in page order. Those with nothing to show are left out of the page and the navigation.
 */
export function visibleSections(portfolio: Portfolio): SectionLink[] {
  const sections: (SectionLink & { show: boolean })[] = [
    { id: "about", label: "About", primary: true, show: hasAbout(portfolio) },
    { id: "experiences", label: "Experience", primary: true, show: portfolio.experiences.length > 0 },
    { id: "education", label: "Education", primary: true, show: portfolio.education.length > 0 },
    { id: "skills", label: "Skills", primary: true, show: hasSkills(portfolio) },
    { id: "projects", label: "Projects", primary: true, show: portfolio.projects.length > 0 },
    { id: "services", label: "Services", primary: true, show: portfolio.services.length > 0 },
    { id: "testimonials", label: "Testimonials", primary: false, show: portfolio.testimonials.length > 0 },
    { id: "certifications", label: "Certifications", primary: false, show: portfolio.certifications.length > 0 },
    { id: "achievements", label: "Achievements", primary: false, show: portfolio.achievements.length > 0 },
    { id: "faqs", label: "FAQ", primary: false, show: portfolio.faqs.length > 0 },
  ];
  return sections.filter((section) => section.show);
}

export const hasSkills = (portfolio: Portfolio) =>
  portfolio.skills.length > 0 || portfolio.technologies.length > 0;

/** The introduction also has figures to show, so it does not depend on the longer text. */
export const hasAbout = ({ profile }: Portfolio) =>
  Boolean(profile && (profile.about_me || profile.years_of_experience));
