"use client";

import { THEME_KEY } from "@/lib/theme";
import { cx } from "@/lib/format";
import { Icon } from "./Icon";

/** The theme lives on <html>, set before first paint, so both icons render and CSS picks one. */
export function ThemeToggle({ className }: { className?: string }) {
  function toggle() {
    const root = document.documentElement;
    const theme = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Storage can be blocked; the choice then lasts until the next page load.
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Switch between light and dark theme"
      title="Switch theme"
      className={cx(
        "inline-flex size-10 shrink-0 items-center justify-center rounded-lg transition-colors hover:bg-sunken",
        className,
      )}
    >
      <Icon name="moon" className="size-5 dark:hidden" />
      <Icon name="sun" className="hidden size-5 dark:block" />
    </button>
  );
}
