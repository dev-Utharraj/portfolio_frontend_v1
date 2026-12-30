import type { IconName } from "@/components/ui/Icon";

export interface Area {
  icon: IconName;
  /** Badge colour with an icon colour that is readable on it. */
  badge: string;
}

const COBALT = "bg-cobalt text-white";
const CORAL = "bg-coral text-midnight";
const SUN = "bg-sun text-midnight";
const JADE = "bg-jade text-midnight";
const PINK = "bg-pink text-midnight";
const SKY = "bg-sky text-midnight";

/** One icon and colour per subject, so it looks the same on the site and in the admin. */
export const AREAS = {
  overview: { icon: "dashboard", badge: COBALT },
  messages: { icon: "inbox", badge: CORAL },
  profile: { icon: "user", badge: SKY },
  experiences: { icon: "briefcase", badge: CORAL },
  education: { icon: "graduation", badge: JADE },
  certifications: { icon: "certificate", badge: PINK },
  achievements: { icon: "trophy", badge: SUN },
  "social-links": { icon: "share", badge: SKY },
  projects: { icon: "projects", badge: COBALT },
  technologies: { icon: "cpu", badge: JADE },
  skills: { icon: "code", badge: SUN },
  "skill-categories": { icon: "tags", badge: PINK },
  services: { icon: "wrench", badge: CORAL },
  testimonials: { icon: "quote", badge: PINK },
  faqs: { icon: "question", badge: SKY },
  contact: { icon: "mail", badge: SUN },
  media: { icon: "images", badge: JADE },
  settings: { icon: "settings", badge: SUN },
  account: { icon: "account", badge: COBALT },
} satisfies Record<string, Area>;

export type AreaName = keyof typeof AREAS;
