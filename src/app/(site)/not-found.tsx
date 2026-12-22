import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BRAND_NAME } from "@/lib/brand";

export const metadata: Metadata = { title: "Page Not Found" };

/**
 * Styled 404 for unknown routes. Rendered inside the root layout; links
 * back to the main public pages so visitors are never stranded.
 */
export default function NotFound() {
  return (
    <section className="bg-navy-900">
      <div className="mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-widest text-gold-400">
          {BRAND_NAME}
        </p>
        <h1 className="mt-4 text-6xl font-bold text-white">404</h1>
        <p className="mx-auto mt-4 max-w-md text-lg text-white/80">
          This page could not be found. It may have moved, or the address may
          have a typo.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild variant="gold" size="lg">
            <Link href="/">Back to home</Link>
          </Button>
          <Button
            asChild
            size="lg"
            className="bg-white/10 text-white hover:bg-white/20"
          >
            <Link href="/programmes">Explore programmes</Link>
          </Button>
          <Button
            asChild
            size="lg"
            className="bg-white/10 text-white hover:bg-white/20"
          >
            <Link href="/contact">Contact us</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
