"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import { PROGRAMME_LINKS } from "@/components/layout/nav-items";
import { cn } from "@/lib/utils";

/**
 * Accessible "Programmes" dropdown for the desktop header.
 * Opens on hover (fine pointers), click, and keyboard focus; closes on
 * Escape, outside click, and route change. Arrow keys move through items.
 */
export function ProgrammesDropdown() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const pathname = usePathname();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Close whenever the route changes.
  // Close whenever the route changes (render-phase adjustment).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  function scheduleClose() {
    closeTimer.current = setTimeout(() => setOpen(false), 160);
  }
  function cancelClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }

  function onMenuKeyDown(event: React.KeyboardEvent) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const items = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    );
    const index = items.indexOf(document.activeElement as HTMLElement);
    const next =
      event.key === "ArrowDown"
        ? items[(index + 1) % items.length]
        : items[(index - 1 + items.length) % items.length];
    next?.focus();
  }

  const isActive = PROGRAMME_LINKS.some((l) => pathname === l.href) ||
    pathname === "/programmes";

  return (
    <div
      ref={rootRef}
      className="relative"
      onMouseEnter={() => {
        cancelClose();
        setOpen(true);
      }}
      onMouseLeave={scheduleClose}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="programmes-menu"
        onClick={() => setOpen((v) => !v)}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setOpen(true);
            requestAnimationFrame(() =>
              rootRef.current
                ?.querySelector<HTMLElement>('[role="menuitem"]')
                ?.focus()
            );
          }
        }}
        className={cn(
          "inline-flex items-center gap-1 rounded-md px-1 py-2 text-sm font-medium transition hover:text-navy-900",
          isActive ? "text-navy-900" : "text-ink/80"
        )}
      >
        Programmes
        <ChevronDown
          className={cn(
            "h-4 w-4 transition-transform duration-200",
            open && "rotate-180"
          )}
          aria-hidden
        />
      </button>

      {open ? (
        <div
          id="programmes-menu"
          role="menu"
          aria-label="Programmes"
          onKeyDown={onMenuKeyDown}
          className="absolute left-0 top-full z-50 w-80 pt-2"
        >
          <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white p-2 shadow-xl">
            {PROGRAMME_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                role="menuitem"
                className="block rounded-xl px-3 py-2.5 transition hover:bg-gold-50 focus-visible:bg-gold-50"
              >
                <span className="block text-sm font-semibold text-navy-900">
                  {item.label}
                </span>
                <span className="block text-xs text-ink/60">
                  {item.description}
                </span>
              </Link>
            ))}
            <Link
              href="/programmes"
              role="menuitem"
              className="mt-1 block rounded-xl border-t border-navy-100 px-3 py-2.5 text-sm font-semibold text-gold-700 transition hover:bg-gold-50 focus-visible:bg-gold-50"
            >
              All programmes →
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}
