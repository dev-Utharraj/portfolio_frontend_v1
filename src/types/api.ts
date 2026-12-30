/** Types mirroring docs/api-endpoints.md. Keep field names identical to the API. */

export interface ApiFieldError {
  field: string | null;
  message: string;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: ApiFieldError[];
}

export interface Pagination {
  page: number;
  limit: number;
  total_items: number;
  total_pages: number;
}

export interface Paginated<T> {
  items: T[];
  pagination: Pagination;
}

export interface Timestamps {
  created_at: string;
  updated_at: string;
}

export interface Profile {
  full_name: string;
  professional_title: string | null;
  short_bio: string | null;
  about_me: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  profile_image_url: string | null;
  resume_url: string | null;
  years_of_experience: number | null;
}

export interface Technology {
  id: number;
  name: string;
  category: string | null;
  icon_url: string | null;
  website_url: string | null;
}

export interface ProjectFeature {
  id: number;
  feature_title: string;
  feature_description: string | null;
  display_order: number;
}

export interface ProjectMedia {
  id: number;
  media_type: string;
  media_url: string;
  alt_text: string | null;
  display_order: number;
}

export interface ProjectSummary {
  id: number;
  title: string;
  slug: string;
  short_description: string | null;
  github_url: string | null;
  live_url: string | null;
  thumbnail_url: string | null;
  project_status: string;
  is_featured: boolean;
  start_date: string | null;
  end_date: string | null;
  technologies: Technology[];
}

export interface ProjectDetail extends ProjectSummary {
  description: string | null;
  problem_statement: string | null;
  solution: string | null;
  features: ProjectFeature[];
  media: ProjectMedia[];
}

export interface Experience {
  id: number;
  company_name: string;
  job_title: string;
  employment_type: string | null;
  location: string | null;
  description: string | null;
  start_date: string;
  end_date: string | null;
  is_current: boolean;
  display_order: number;
}

export interface Skill {
  id: number;
  category_id: number | null;
  name: string;
  proficiency_level: string | null;
  icon_url: string | null;
  years_of_experience: number | null;
  display_order: number;
}

export interface SkillCategory {
  id: number;
  name: string;
  description: string | null;
  display_order: number;
}

export interface Education {
  id: number;
  institution_name: string;
  degree: string;
  field_of_study: string | null;
  grade: string | null;
  location: string | null;
  description: string | null;
  start_date: string | null;
  end_date: string | null;
  is_current: boolean;
  display_order: number;
}

export interface Certification {
  id: number;
  name: string;
  issuing_organization: string;
  description: string | null;
  issue_date: string | null;
  expiry_date: string | null;
  credential_id: string | null;
  credential_url: string | null;
  image_url: string | null;
  display_order: number;
}

export interface Achievement {
  id: number;
  title: string;
  issuer: string | null;
  description: string | null;
  achievement_date: string | null;
  url: string | null;
  image_url: string | null;
  display_order: number;
}

export interface Service {
  id: number;
  title: string;
  description: string | null;
  icon_url: string | null;
  display_order: number;
}

export interface Testimonial {
  id: number;
  client_name: string;
  client_title: string | null;
  client_company: string | null;
  client_image_url: string | null;
  content: string;
  rating: number | null;
  display_order: number;
}

export interface SocialLink {
  id: number;
  platform: string;
  url: string;
  icon_url: string | null;
  display_order: number;
}

export interface Faq {
  id: number;
  question: string;
  answer: string;
  category: string | null;
  display_order: number;
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string | null;
  message: string;
}

export interface ContactInquiry extends Timestamps {
  id: number;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  status: string;
}

export interface SiteSetting extends Timestamps {
  id: number;
  setting_key: string;
  setting_value: unknown;
  description: string | null;
}

export interface MediaAsset extends Timestamps {
  id: number;
  original_filename: string;
  file_url: string;
  mime_type: string;
  file_size: number;
  alt_text: string | null;
}

export interface Admin {
  id: number;
  name: string;
  email: string;
  is_active: boolean;
  last_login_at: string | null;
}

export interface TokenData {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export interface LoginData extends TokenData {
  admin: Admin;
}
