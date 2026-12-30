import type { Field, Resource } from "./types";

export type { AdminRecord, Column, Field, Resource } from "./types";

const displayOrder: Field = {
  name: "display_order",
  label: "Display order",
  type: "number",
  integer: true,
  min: 0,
  max: 1_000_000,
  defaultValue: 0,
  required: true,
  help: "Lower numbers come first.",
};

const icon: Field = {
  name: "icon_url",
  label: "Icon",
  type: "asset",
  accept: "image",
  help: "Leave empty to use the icon that matches the name.",
};

const ORDER_SORT = { value: "display_order", label: "Display order" };
const DATE_SORTS = [
  { value: "created_at", label: "Date added" },
  { value: "updated_at", label: "Last updated" },
];

const currentHasNoEnd = (payload: Record<string, unknown>): Record<string, string> =>
  payload.is_current && payload.end_date
    ? { end_date: "Leave the end date empty while this is current." }
    : {};

const published = {
  visibility: { field: "is_published", on: "Published", off: "Draft" },
  filters: [{ name: "is_published", label: "Visibility", type: "boolean", yes: "Published", no: "Draft" }],
} satisfies Pick<Resource, "visibility" | "filters">;

const active = {
  visibility: { field: "is_active", on: "Active", off: "Hidden" },
  filters: [{ name: "is_active", label: "Visibility", type: "boolean", yes: "Active", no: "Hidden" }],
} satisfies Pick<Resource, "visibility" | "filters">;

export const RESOURCES: Resource[] = [
  {
    path: "projects",
    area: "projects",
    label: "Projects",
    singular: "project",
    title: "title",
    subtitle: "short_description",
    image: "thumbnail_url",
    ...published,
    filters: [
      ...published.filters,
      { name: "is_featured", label: "Featured", type: "boolean", yes: "Featured", no: "Not featured" },
    ],
    columns: [
      { name: "project_status", label: "Status", sort: "project_status" },
      { name: "start_date", label: "Dates", kind: "range", sort: "start_date" },
      { name: "is_featured", label: "Featured", kind: "boolean" },
    ],
    sorts: [{ value: "title", label: "Title" }, { value: "end_date", label: "End date" }, ...DATE_SORTS],
    fields: [
      { name: "title", label: "Title", type: "text", max: 200, required: true },
      {
        name: "slug",
        label: "URL slug",
        type: "text",
        max: 220,
        slug: true,
        help: "The project’s address, such as task-manager-api. Made from the title when left empty.",
      },
      { name: "short_description", label: "Short description", type: "textarea", rows: 2, help: "Shown on project cards." },
      { name: "description", label: "Full description", type: "textarea", rows: 6 },
      { name: "problem_statement", label: "The problem", type: "textarea", rows: 4 },
      { name: "solution", label: "The solution", type: "textarea", rows: 4 },
      { name: "technology_ids", label: "Technologies", type: "references", resource: "technologies", source: "technologies" },
      { name: "thumbnail_url", label: "Cover image", type: "asset", accept: "image" },
      { name: "live_url", label: "Live demo URL", type: "url" },
      { name: "github_url", label: "Source code URL", type: "url" },
      {
        name: "project_status",
        label: "Status",
        type: "text",
        max: 30,
        required: true,
        suggestions: ["completed", "in_progress", "planned", "archived"],
      },
      { name: "start_date", label: "Start date", type: "date" },
      { name: "end_date", label: "End date", type: "date", notBefore: "start_date" },
      { name: "is_featured", label: "Featured", type: "boolean", defaultValue: false, description: "Show this project first" },
      { name: "is_published", label: "Published", type: "boolean", defaultValue: false, description: "Visible on the public site" },
      {
        name: "features",
        label: "Features",
        type: "rows",
        itemLabel: "feature",
        maxRows: 100,
        fields: [
          { name: "feature_title", label: "Title", type: "text", max: 200, required: true },
          { name: "feature_description", label: "Description", type: "textarea", rows: 2 },
        ],
      },
      {
        name: "media",
        label: "Gallery",
        type: "rows",
        itemLabel: "gallery item",
        maxRows: 100,
        fields: [
          { name: "media_url", label: "File", type: "asset", accept: "image", required: true },
          {
            name: "media_type",
            label: "Type",
            type: "text",
            max: 50,
            required: true,
            suggestions: ["image", "video"],
            help: "Images and videos are embedded. Anything else is shown as a link.",
          },
          { name: "alt_text", label: "Description for screen readers", type: "text", max: 300 },
        ],
      },
    ],
  },
  {
    path: "experiences",
    area: "experiences",
    label: "Experience",
    singular: "experience",
    title: "job_title",
    subtitle: "company_name",
    columns: [
      { name: "employment_type", label: "Type" },
      { name: "location", label: "Location" },
      { name: "start_date", label: "Dates", kind: "range", sort: "start_date" },
      { name: "display_order", label: "Order", sort: "display_order" },
    ],
    sorts: [
      { value: "job_title", label: "Job title" },
      { value: "company_name", label: "Company" },
      { value: "end_date", label: "End date" },
      ...DATE_SORTS,
    ],
    check: currentHasNoEnd,
    fields: [
      { name: "job_title", label: "Job title", type: "text", max: 200, required: true },
      { name: "company_name", label: "Company", type: "text", max: 200, required: true },
      {
        name: "employment_type",
        label: "Employment type",
        type: "text",
        max: 50,
        suggestions: ["Full-time", "Part-time", "Contract", "Freelance", "Internship"],
      },
      { name: "location", label: "Location", type: "text", max: 150 },
      { name: "is_current", label: "Current role", type: "boolean", defaultValue: false, description: "I work here now" },
      { name: "start_date", label: "Start date", type: "date", required: true },
      { name: "end_date", label: "End date", type: "date", notBefore: "start_date" },
      { name: "description", label: "Description", type: "textarea", rows: 6 },
      displayOrder,
    ],
  },
  {
    path: "skills",
    area: "skills",
    label: "Skills",
    singular: "skill",
    title: "name",
    image: "icon_url",
    columns: [
      { name: "proficiency_level", label: "Level" },
      { name: "years_of_experience", label: "Experience", kind: "years", sort: "years_of_experience" },
      { name: "display_order", label: "Order", sort: "display_order" },
    ],
    sorts: [{ value: "name", label: "Name" }, ...DATE_SORTS],
    filters: [{ name: "category_id", label: "Category", type: "reference", resource: "skill-categories" }],
    fields: [
      { name: "name", label: "Name", type: "text", max: 100, required: true },
      { name: "category_id", label: "Category", type: "reference", resource: "skill-categories" },
      {
        name: "proficiency_level",
        label: "Level",
        type: "text",
        max: 50,
        suggestions: ["Beginner", "Intermediate", "Advanced", "Expert"],
      },
      { name: "years_of_experience", label: "Years of experience", type: "number", min: 0, max: 99.99 },
      icon,
      displayOrder,
    ],
  },
  {
    path: "skill-categories",
    area: "skill-categories",
    label: "Skill categories",
    singular: "skill category",
    title: "name",
    subtitle: "description",
    readable: false,
    columns: [{ name: "display_order", label: "Order", sort: "display_order" }],
    sorts: [{ value: "name", label: "Name" }, ...DATE_SORTS],
    deleteNote: "Its skills are kept without a category.",
    fields: [
      { name: "name", label: "Name", type: "text", max: 100, required: true },
      { name: "description", label: "Description", type: "textarea", rows: 3 },
      displayOrder,
    ],
  },
  {
    path: "technologies",
    area: "technologies",
    label: "Technologies",
    singular: "technology",
    title: "name",
    image: "icon_url",
    columns: [
      { name: "category", label: "Category", sort: "category" },
      { name: "website_url", label: "Website" },
    ],
    sorts: [{ value: "name", label: "Name" }, ...DATE_SORTS],
    fields: [
      { name: "name", label: "Name", type: "text", max: 100, required: true },
      { name: "category", label: "Category", type: "text", max: 100 },
      { name: "website_url", label: "Website URL", type: "url" },
      icon,
    ],
  },
  {
    path: "education",
    area: "education",
    label: "Education",
    singular: "education entry",
    title: "degree",
    subtitle: "institution_name",
    columns: [
      { name: "field_of_study", label: "Field" },
      { name: "grade", label: "Grade" },
      { name: "start_date", label: "Dates", kind: "range", sort: "start_date" },
      { name: "display_order", label: "Order", sort: "display_order" },
    ],
    sorts: [
      { value: "degree", label: "Degree" },
      { value: "institution_name", label: "Institution" },
      { value: "end_date", label: "End date" },
      ...DATE_SORTS,
    ],
    check: currentHasNoEnd,
    fields: [
      { name: "degree", label: "Degree", type: "text", max: 200, required: true },
      { name: "institution_name", label: "Institution", type: "text", max: 200, required: true },
      { name: "field_of_study", label: "Field of study", type: "text", max: 200 },
      { name: "grade", label: "Grade", type: "text", max: 50 },
      { name: "location", label: "Location", type: "text", max: 150 },
      { name: "is_current", label: "In progress", type: "boolean", defaultValue: false, description: "I am studying here now" },
      { name: "start_date", label: "Start date", type: "date" },
      { name: "end_date", label: "End date", type: "date", notBefore: "start_date" },
      { name: "description", label: "Description", type: "textarea", rows: 5 },
      displayOrder,
    ],
  },
  {
    path: "certifications",
    area: "certifications",
    label: "Certifications",
    singular: "certification",
    title: "name",
    subtitle: "issuing_organization",
    image: "image_url",
    columns: [
      { name: "issue_date", label: "Issued", kind: "date", sort: "issue_date" },
      { name: "expiry_date", label: "Expires", kind: "date", sort: "expiry_date" },
      { name: "display_order", label: "Order", sort: "display_order" },
    ],
    sorts: [{ value: "name", label: "Name" }, ...DATE_SORTS],
    fields: [
      { name: "name", label: "Name", type: "text", max: 200, required: true },
      { name: "issuing_organization", label: "Issued by", type: "text", max: 200, required: true },
      { name: "issue_date", label: "Issue date", type: "date" },
      { name: "expiry_date", label: "Expiry date", type: "date", notBefore: "issue_date" },
      { name: "credential_id", label: "Credential ID", type: "text", max: 200 },
      { name: "credential_url", label: "Verification URL", type: "url" },
      { name: "image_url", label: "Badge image", type: "asset", accept: "image" },
      { name: "description", label: "Description", type: "textarea", rows: 4 },
      displayOrder,
    ],
  },
  {
    path: "achievements",
    area: "achievements",
    label: "Achievements",
    singular: "achievement",
    title: "title",
    subtitle: "issuer",
    image: "image_url",
    columns: [
      { name: "achievement_date", label: "Date", kind: "date", sort: "achievement_date" },
      { name: "display_order", label: "Order", sort: "display_order" },
    ],
    sorts: [{ value: "title", label: "Title" }, ...DATE_SORTS],
    fields: [
      { name: "title", label: "Title", type: "text", max: 200, required: true },
      { name: "issuer", label: "Awarded by", type: "text", max: 200 },
      { name: "achievement_date", label: "Date", type: "date" },
      { name: "url", label: "Link", type: "url" },
      { name: "image_url", label: "Image", type: "asset", accept: "image" },
      { name: "description", label: "Description", type: "textarea", rows: 4 },
      displayOrder,
    ],
  },
  {
    path: "services",
    area: "services",
    label: "Services",
    singular: "service",
    title: "title",
    subtitle: "description",
    image: "icon_url",
    ...active,
    columns: [{ name: "display_order", label: "Order", sort: "display_order" }],
    sorts: [{ value: "title", label: "Title" }, ...DATE_SORTS],
    fields: [
      { name: "title", label: "Title", type: "text", max: 200, required: true },
      { name: "description", label: "Description", type: "textarea", rows: 5 },
      icon,
      { name: "is_active", label: "Active", type: "boolean", defaultValue: true, description: "Visible on the public site" },
      displayOrder,
    ],
  },
  {
    path: "testimonials",
    area: "testimonials",
    label: "Testimonials",
    singular: "testimonial",
    title: "client_name",
    subtitle: "content",
    image: "client_image_url",
    ...published,
    columns: [
      { name: "client_company", label: "Company" },
      { name: "rating", label: "Rating", kind: "rating", sort: "rating" },
      { name: "display_order", label: "Order", sort: "display_order" },
    ],
    sorts: [{ value: "client_name", label: "Client name" }, ...DATE_SORTS],
    fields: [
      { name: "client_name", label: "Client name", type: "text", max: 150, required: true },
      { name: "client_title", label: "Client job title", type: "text", max: 200 },
      { name: "client_company", label: "Client company", type: "text", max: 200 },
      { name: "content", label: "Testimonial", type: "textarea", max: 5000, rows: 6, required: true },
      { name: "rating", label: "Rating", type: "number", integer: true, min: 1, max: 5, help: "From 1 to 5." },
      { name: "client_image_url", label: "Client photo", type: "asset", accept: "image" },
      { name: "is_published", label: "Published", type: "boolean", defaultValue: false, description: "Visible on the public site" },
      displayOrder,
    ],
  },
  {
    path: "faqs",
    area: "faqs",
    label: "FAQs",
    singular: "FAQ",
    title: "question",
    subtitle: "answer",
    ...published,
    columns: [
      { name: "category", label: "Category", sort: "category" },
      { name: "display_order", label: "Order", sort: "display_order" },
    ],
    sorts: [{ value: "question", label: "Question" }, ...DATE_SORTS],
    fields: [
      { name: "question", label: "Question", type: "text", max: 500, required: true },
      { name: "answer", label: "Answer", type: "textarea", rows: 6, required: true },
      { name: "category", label: "Category", type: "text", max: 100 },
      { name: "is_published", label: "Published", type: "boolean", defaultValue: false, description: "Visible on the public site" },
      displayOrder,
    ],
  },
  {
    path: "social-links",
    area: "social-links",
    label: "Social links",
    singular: "social link",
    title: "platform",
    subtitle: "url",
    image: "icon_url",
    ...active,
    columns: [{ name: "display_order", label: "Order", sort: "display_order" }],
    sorts: [{ value: "platform", label: "Platform" }, ...DATE_SORTS],
    fields: [
      { name: "platform", label: "Platform", type: "text", max: 100, required: true, suggestions: ["GitHub", "LinkedIn", "X", "YouTube", "Email"] },
      { name: "url", label: "Link", type: "url", link: true, required: true, help: "A web address, mailto: or tel: link." },
      icon,
      { name: "is_active", label: "Active", type: "boolean", defaultValue: true, description: "Visible on the public site" },
      displayOrder,
    ],
  },
];

export const findResource = (path: string) => RESOURCES.find((resource) => resource.path === path);

/** Every `sort_by` value the resource accepts, for the sort menu. */
export function sortOptions(resource: Resource) {
  const fromColumns = resource.columns
    .filter((column) => column.sort && column.sort !== "display_order")
    .map((column) => ({ value: column.sort!, label: column.kind === "range" ? "Start date" : column.label }));
  const hasOrder = resource.columns.some((column) => column.sort === "display_order");
  return [...(hasOrder ? [ORDER_SORT] : []), ...resource.sorts, ...fromColumns];
}
