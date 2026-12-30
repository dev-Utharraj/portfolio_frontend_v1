/** Unauthenticated portfolio endpoints. Usable from the server and the browser. */
import { request, type Query, type RequestOptions } from "./http";
import type {
  Achievement,
  Certification,
  ContactPayload,
  Education,
  Experience,
  Faq,
  Paginated,
  Service,
  Skill,
  SkillCategory,
  SocialLink,
  Technology,
  Testimonial,
} from "@/types/api";

export interface PublicCollections {
  achievements: Achievement;
  certifications: Certification;
  education: Education;
  experiences: Experience;
  faqs: Faq;
  services: Service;
  skills: Skill;
  "skill-categories": SkillCategory;
  "social-links": SocialLink;
  technologies: Technology;
  testimonials: Testimonial;
}

export const MAX_PAGE_SIZE = 100;

/** Reads every page of a public list. */
export async function listAll<T>(
  path: string,
  options: RequestOptions = {},
  query: Query = {},
): Promise<T[]> {
  const items: T[] = [];
  for (let page = 1; ; page += 1) {
    const data = await request<Paginated<T>>(`/portfolio/${path}`, {
      ...options,
      query: { ...query, page, limit: MAX_PAGE_SIZE },
    });
    items.push(...data.items);
    if (page >= data.pagination.total_pages) return items;
  }
}

export function sendContactMessage(payload: ContactPayload): Promise<null> {
  return request<null>("/portfolio/contact", { method: "POST", body: payload });
}
