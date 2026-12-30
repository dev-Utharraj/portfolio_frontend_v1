import type { AreaName } from "@/lib/areas";
import { RESOURCES } from "../resources";

export interface NavItem {
  href: string;
  label: string;
  area: AreaName;
}

const resource = (path: string): NavItem => {
  const { label, area } = RESOURCES.find((item) => item.path === path)!;
  return { href: `/admin/${path}`, label, area };
};

export const NAVIGATION: { label: string | null; items: NavItem[] }[] = [
  {
    label: null,
    items: [
      { href: "/admin", label: "Overview", area: "overview" },
      { href: "/admin/messages", label: "Messages", area: "messages" },
    ],
  },
  {
    label: "About you",
    items: [
      { href: "/admin/profile", label: "Profile and about", area: "profile" },
      resource("experiences"),
      resource("education"),
      resource("certifications"),
      resource("achievements"),
      resource("social-links"),
    ],
  },
  {
    label: "Work",
    items: [
      resource("projects"),
      resource("technologies"),
      resource("skills"),
      resource("skill-categories"),
      resource("services"),
      resource("testimonials"),
      resource("faqs"),
    ],
  },
  {
    label: "Site",
    items: [
      { href: "/admin/media", label: "Media", area: "media" },
      { href: "/admin/settings", label: "Site settings", area: "settings" },
      { href: "/admin/account", label: "Account", area: "account" },
    ],
  },
];
