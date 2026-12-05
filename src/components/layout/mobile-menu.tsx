"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

/**
 * Hamburger menu for small screens: a button in the site header that opens
 * the full navigation as a dropdown panel. Closes when a link is tapped.
 */
export function MobileMenu({
  items,
}: {
  items: { href: string; label: string }[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="mobile-nav-panel"
        aria-label={open ? "Close menu" : "Open menu"}
        className="flex h-10 w-10 items-center justify-center rounded-lg text-navy-900 transition hover:bg-mist"
      >
        {open ? (
          <X className="h-6 w-6" aria-hidden />
        ) : (
          <Menu className="h-6 w-6" aria-hidden />
        )}
      </button>
      {open ? (
        <nav
          id="mobile-nav-panel"
          aria-label="Main navigation mobile"
          className="absolute inset-x-0 top-full border-b border-navy-100 bg-white py-2 shadow-lg"
        >
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="block px-4 py-3 text-base font-medium text-ink/85 transition hover:bg-mist hover:text-navy-900 sm:px-6"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      ) : null}
    </div>
  );
}
