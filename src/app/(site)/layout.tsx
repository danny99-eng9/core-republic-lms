import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { LOGO_PATH, BRAND_NAME } from "@/lib/brand";
import { Button } from "@/components/ui/button";
import { MotionProvider } from "@/components/motion/motion-provider";

/**
 * Static placeholder shown while the session-aware header streams in.
 * Deliberately a plain div (aria-hidden) so assistive tech only ever
 * sees the single real <header> landmark.
 */
function HeaderFallback() {
  return (
    <div aria-hidden className="border-b border-navy-100 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <Link href="/" tabIndex={-1} className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <span className="shield-badge flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg">
            <Image
              src={LOGO_PATH}
              alt="CORE REPUBLIC logo"
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
            />
          </span>
          <span className="whitespace-nowrap text-sm font-bold tracking-wide text-navy-900 sm:text-base">
            {BRAND_NAME}
          </span>
        </Link>
        <div className="ml-4 hidden items-center gap-5 lg:flex xl:ml-6">
          {["About", "Programmes", "Tutors", "Contact", "FAQ"].map((label) => (
            <span key={label} className="text-sm font-medium text-ink/80">
              {label}
            </span>
          ))}
        </div>
        <div className="ml-auto flex shrink-0 items-center gap-2">
          <Button asChild variant="ghost" size="sm" className="hidden lg:inline-flex">
            <Link href="/login" tabIndex={-1}>Log in</Link>
          </Button>
          <Button asChild variant="gold" size="sm">
            <Link href="/register" tabIndex={-1}>Register</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <MotionProvider>
      <Suspense fallback={<HeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </MotionProvider>
  );
}
