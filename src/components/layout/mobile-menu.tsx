"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { ASSESSMENT_LINK, NAV_LINKS, PROGRAMME_LINKS } from "@/components/layout/nav-items";
import { Button } from "@/components/ui/button";

/**
 * Hamburger menu for small screens. Opens a slide-down drawer under the
 * sticky header with a semi-transparent scrim behind it. Closes on link
 * tap, scrim tap, Escape, and route change. Log in / Register (or the
 * dashboard link when signed in) live inside the drawer so the header
 * bar itself stays uncluttered at 390px.
 */
export function MobileMenu({
  dashboardHref,
}: {
  /** Role home for signed-in users; null/undefined when signed out. */
  dashboardHref?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close whenever the route changes (render-phase adjustment).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const linkClass =
    "block rounded-lg px-3 py-2.5 text-base font-medium text-ink/85 transition hover:bg-mist hover:text-navy-900";

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        aria-label={open ? "Close menu" : "Open menu"}
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-navy-900 transition hover:bg-mist"
      >
        {open ? (
          <X className="h-6 w-6" aria-hidden />
        ) : (
          <Menu className="h-6 w-6" aria-hidden />
        )}
      </button>

      {open ? (
        <>
          {/* Scrim: dims the page; tapping it closes the drawer. */}
          <button
            type="button"
            aria-label="Close menu"
            tabIndex={-1}
            onClick={() => setOpen(false)}
            className="fixed inset-0 top-16 z-30 cursor-default bg-navy-950/45"
          />
          <nav
            id="mobile-nav-panel"
            aria-label="Main navigation mobile"
            className="absolute inset-x-0 top-full z-40 max-h-[calc(100dvh-4rem)] overflow-y-auto border-b border-navy-100 bg-white px-4 py-4 shadow-xl sm:px-6"
          >
            <p className="px-3 text-xs font-semibold uppercase tracking-wider text-gold-700">
              Programmes
            </p>
            <div className="mt-1">
              {PROGRAMME_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={linkClass}
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/programmes"
                onClick={() => setOpen(false)}
                className={linkClass}
              >
                All programmes
              </Link>
            </div>
            <div className="mt-3 border-t border-navy-100 pt-3">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={linkClass}
                >
                  {item.label}
                </Link>
              ))}
            </div>
            <Link
              href={ASSESSMENT_LINK.href}
              onClick={() => setOpen(false)}
              className="mt-3 block rounded-lg bg-gold-50 px-3 py-2.5 text-base font-semibold text-gold-700"
            >
              {ASSESSMENT_LINK.label}
            </Link>
            <div className="mt-4 flex gap-3 border-t border-navy-100 pt-4">
              {dashboardHref ? (
                <Button asChild size="lg" className="flex-1">
                  <Link href={dashboardHref} onClick={() => setOpen(false)}>
                    My dashboard
                  </Link>
                </Button>
              ) : (
                <>
                  <Button asChild variant="outline" size="lg" className="flex-1">
                    <Link href="/login" onClick={() => setOpen(false)}>
                      Log in
                    </Link>
                  </Button>
                  <Button asChild variant="gold" size="lg" className="flex-1">
                    <Link href="/register" onClick={() => setOpen(false)}>
                      Register
                    </Link>
                  </Button>
                </>
              )}
            </div>
          </nav>
        </>
      ) : null}
    </div>
  );
}
