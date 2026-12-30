export const THEME_KEY = "portfolio-theme";

/** Runs before first paint: the visitor's saved choice wins, then their system setting. */
export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_KEY}")}catch(e){}
document.documentElement.dataset.theme=t==="dark"||t==="light"?t:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"})()`;

/** Applies the public site's default, but only for visitors who have not chosen a theme. */
export const defaultThemeScript = (dark: boolean) =>
  `(function(){try{if(localStorage.getItem("${THEME_KEY}"))return}catch(e){}document.documentElement.dataset.theme="${dark ? "dark" : "light"}"})()`;
