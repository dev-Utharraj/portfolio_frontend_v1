import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Spinner } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cx } from "@/lib/format";

const VARIANTS = {
  solid: "bg-primary text-on-primary",
  outline: "pill-outline border-2 border-line text-muted",
};
const SIZES = { md: "min-h-12 px-6 text-sm", lg: "min-h-15 px-7.5" };

interface Look {
  variant?: keyof typeof VARIANTS;
  size?: keyof typeof SIZES;
  className?: string;
}

const pillClass = ({ variant = "solid", size = "lg", className }: Look) =>
  cx("pill", VARIANTS[variant], SIZES[size], className);

function Label({ icon = "arrowRight", children }: { icon?: IconName; children: ReactNode }) {
  return (
    <>
      <span className="pill-in">
        <Icon name={icon} className="size-4.5" />
      </span>
      <span className="pill-text">{children}</span>
      <span className="pill-out">
        <Icon name={icon} className="size-4.5" />
      </span>
    </>
  );
}

/** Internal paths use the router; everything else opens in a new tab. */
export function PillLink({
  href,
  icon,
  label,
  children,
  ...look
}: Look & { href: string; icon?: IconName; label?: string; children: ReactNode }) {
  const className = pillClass(look);
  if (/^\/(?!\/|uploads\/)/.test(href)) {
    return (
      <Link href={href} aria-label={label} className={className}>
        <Label icon={icon}>{children}</Label>
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={className}>
      <Label icon={icon}>{children}</Label>
    </a>
  );
}

export function PillButton({
  variant,
  size,
  icon,
  busy = false,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & Look & { icon?: IconName; busy?: boolean }) {
  return (
    <button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={pillClass({ variant, size, className })}
      {...props}
    >
      {busy ? (
        <>
          <Spinner />
          {children}
        </>
      ) : (
        <Label icon={icon}>{children}</Label>
      )}
    </button>
  );
}

/** Looks like a button inside a card whose title link already covers the whole card. */
export function PillFace({ children }: { children: ReactNode }) {
  return (
    <span aria-hidden="true" className={cx(pillClass({ variant: "outline", size: "md" }), "pill-follow")}>
      <Label>{children}</Label>
    </span>
  );
}
