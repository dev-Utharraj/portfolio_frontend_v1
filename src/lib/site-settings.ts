/**
 * Setting values are free-form JSON in the API, so each one is checked before use and ignored
 * when it does not have the shape the site understands.
 */
export interface SiteSettings {
  title: string | null;
  description: string | null;
  footerText: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  primaryColor: string | null;
  darkMode: boolean | null;
}

export const EMPTY_SITE_SETTINGS: SiteSettings = {
  title: null,
  description: null,
  footerText: null,
  seoTitle: null,
  seoDescription: null,
  primaryColor: null,
  darkMode: null,
};

const text = (value: unknown) => (typeof value === "string" && value.trim() ? value.trim() : null);

const record = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

export function parseSiteSettings(raw: Record<string, unknown>): SiteSettings {
  const seo = record(raw.seo);
  const theme = record(raw.theme);
  const color = text(theme.primary_color);
  const untouched = color?.toLowerCase() === "#2d3bf0" && theme.dark_mode === false;
  return {
    title: text(raw.site_title),
    description: text(raw.site_description),
    footerText: text(raw.footer_text),
    seoTitle: text(seo.title),
    seoDescription: text(seo.description),
    // The template offered by the settings page before the redesign counts as "not customised".
    primaryColor: !untouched && color && /^#[0-9a-f]{6}$/i.test(color) ? color : null,
    darkMode: !untouched && typeof theme.dark_mode === "boolean" ? theme.dark_mode : null,
  };
}

/**
 * White, unless the given #rrggbb colour is too light for it. The limit is just below the contrast
 * of white on the default crimson, so that saving the default colour does not change the text.
 */
export function readableOn(hex: string): string {
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return 1.05 / (luminance + 0.05) >= 3.8 ? "#ffffff" : "#14163a";
}
