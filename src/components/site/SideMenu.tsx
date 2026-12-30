"use client";

import Link from "next/link";
import { useRef, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import type { NavLink } from "./HeaderFrame";

/** The full navigation and contact details. A native modal, so focus and Escape are handled. */
export function SideMenu({
  name,
  links,
  children,
}: {
  name: string;
  links: NavLink[];
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();

  return (
    <>
      <button
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => ref.current?.showModal()}
        className="inline-flex size-11 items-center justify-center rounded-full border-2 border-primary bg-primary text-on-primary transition-colors duration-300 hover:bg-transparent hover:text-link"
      >
        <Icon name="menu" />
      </button>
      <dialog
        ref={ref}
        aria-label="Menu"
        // A click on the backdrop lands on the dialog itself.
        onClick={(event) => event.target === event.currentTarget && close()}
        className="side-menu fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-md overflow-y-auto overscroll-contain bg-surface text-ink"
      >
        <div className="flex min-h-full flex-col p-6 sm:p-10">
          <div className="flex items-center justify-between gap-4">
            <p className="min-w-0 truncate font-display text-2xl font-bold">{name}</p>
            <button type="button" aria-label="Close menu" onClick={close} className="orb size-11 shrink-0">
              <Icon name="close" />
            </button>
          </div>
          <nav aria-label="Menu" className="my-8">
            <ul>
              {links.map((link) => (
                <li key={link.id} className="border-b-2 border-line">
                  <Link
                    href={`/#${link.id}`}
                    onClick={close}
                    className="group flex min-h-14 items-center justify-between font-display text-xl font-bold transition-[color,padding] duration-300 hover:pl-2 hover:text-link"
                  >
                    {link.label}
                    <Icon name="arrowRight" className="size-4.5 opacity-40 transition-opacity group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto">{children}</div>
        </div>
      </dialog>
    </>
  );
}
