"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AreaBadge } from "@/components/brand/AreaBadge";
import { Tile } from "@/components/brand/Tile";
import { Button, IconButton, Spinner } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/feedback";
import { Icon } from "@/components/ui/Icon";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { describeError } from "@/lib/api/http";
import { cx } from "@/lib/format";
import { useAuth } from "../AuthProvider";
import { useToast } from "../Toasts";
import { NAVIGATION } from "./navigation";

/** The API enforces access; this only decides what to show. */
export function AdminShell({ children }: { children: ReactNode }) {
  const { state, retry } = useAuth();
  const router = useRouter();
  const signedOut = state.status === "signed-out";

  useEffect(() => {
    if (signedOut) router.replace("/admin/login");
  }, [signedOut, router]);

  if (state.status === "unreachable") {
    return <ErrorState message={state.message} onRetry={retry} />;
  }
  if (state.status !== "signed-in") {
    return (
      <div role="status" aria-label="Loading" className="flex min-h-dvh items-center justify-center text-muted">
        <Spinner className="size-8" />
      </div>
    );
  }
  return <Frame name={state.admin.name}>{children}</Frame>;
}

function Frame({ name, children }: { name: string; children: ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[16.5rem_1fr]">
      <aside className="hidden border-r border-line bg-surface lg:block">
        <div className="sticky top-0 h-dvh">
          <Sidebar name={name} />
        </div>
      </aside>
      {menuOpen && <Drawer name={name} onClose={() => setMenuOpen(false)} />}
      <div className="min-w-0">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-1 border-b border-line bg-bg px-3 sm:px-6 lg:px-8">
          <IconButton icon="menu" label="Open menu" className="lg:hidden" onClick={() => setMenuOpen(true)} />
          <div className="mr-auto" />
          <ThemeToggle />
          {/* A full page load, so the site's own theme settings apply. */}
          <a
            href="/"
            target="_blank"
            rel="noopener"
            className="inline-flex h-10 items-center gap-2 rounded-lg px-3 font-semibold hover:bg-sunken"
          >
            View site
            <Icon name="arrowUpRight" />
          </a>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

function Drawer({ name, onClose }: { name: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label="Menu"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // A click on the backdrop targets the dialog itself.
      onClick={(event) => event.target === ref.current && onClose()}
      className="fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-surface text-ink backdrop:bg-midnight/60 lg:hidden"
    >
      <Sidebar name={name} onNavigate={onClose} />
    </dialog>
  );
}

function Sidebar({ name, onNavigate }: { name: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { signOut } = useAuth();
  const notify = useToast();
  const [leaving, setLeaving] = useState(false);

  async function leave() {
    setLeaving(true);
    try {
      await signOut();
    } catch (error) {
      notify(describeError(error), "error");
      setLeaving(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center gap-3 border-b border-line pr-2 pl-5">
        <Tile shape="quarter" color="sky" background="cobalt" className="w-8 rounded-md" />
        <p className="mr-auto font-display text-lg font-bold">Portfolio admin</p>
        {onNavigate && <IconButton icon="close" label="Close menu" onClick={onNavigate} />}
      </div>
      <nav aria-label="Admin" className="min-h-0 flex-1 overflow-y-auto px-3 py-4">
        {NAVIGATION.map((group, index) => (
          <div key={group.label ?? index} className="mb-5">
            {group.label && <p className="mb-1 px-2 text-sm text-muted">{group.label}</p>}
            <ul>
              {group.items.map((item) => {
                const current = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={current ? "page" : undefined}
                      className={cx(
                        "flex min-h-10 items-center gap-3 rounded-lg px-2 text-[0.9375rem]",
                        current ? "bg-sunken font-semibold" : "font-medium hover:bg-sunken",
                      )}
                    >
                      <AreaBadge area={item.area} size="sm" />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="flex shrink-0 items-center gap-2 border-t border-line p-3 pl-5">
        <p className="mr-auto min-w-0 truncate font-semibold">{name}</p>
        <Button variant="ghost" size="sm" icon="logout" busy={leaving} onClick={leave}>
          Sign out
        </Button>
      </div>
    </div>
  );
}
