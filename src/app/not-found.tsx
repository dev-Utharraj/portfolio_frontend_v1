import { Suspense } from "react";
import { SiteTheme } from "@/components/site/SiteTheme";
import { SITE_CLASS } from "@/lib/site-fonts";
import SiteNotFound from "./(site)/not-found";
import "./site.css";

/** For addresses that match no route, which are outside the layout of the public site. */
export default function NotFound() {
  return (
    <main className={`${SITE_CLASS} grid items-center`}>
      <Suspense>
        <SiteTheme />
      </Suspense>
      <SiteNotFound />
    </main>
  );
}
