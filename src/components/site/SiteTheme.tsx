import { getSiteSettings } from "@/lib/api/public-server";
import { EMPTY_SITE_SETTINGS, readableOn } from "@/lib/site-settings";
import { defaultThemeScript } from "@/lib/theme";

/**
 * Applies the public `theme` setting. The colour is a validated #rrggbb value. As text it is mixed
 * towards the ink colour, because a colour picked for buttons can be too dark or light to read.
 */
export async function SiteTheme() {
  const settings = await getSiteSettings();
  const { primaryColor, darkMode } = settings.ok ? settings.data : EMPTY_SITE_SETTINGS;
  return (
    <>
      {primaryColor && (
        <style>{`html .site.site{--primary:${primaryColor};--on-primary:${readableOn(primaryColor)};--link:color-mix(in srgb,${primaryColor} 60%,var(--ink))}`}</style>
      )}
      <script dangerouslySetInnerHTML={{ __html: defaultThemeScript(darkMode ?? true) }} />
    </>
  );
}
