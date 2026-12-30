import { Rajdhani, Rubik } from "next/font/google";

const rajdhani = Rajdhani({
  variable: "--font-rajdhani",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});
const rubik = Rubik({ variable: "--font-rubik", subsets: ["latin"] });

/** Put on the root of every public page. Turns on the tokens and effects in app/site.css. */
export const SITE_CLASS = `site ${rajdhani.variable} ${rubik.variable}`;
