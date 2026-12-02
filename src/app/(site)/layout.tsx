import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { LOGO_PATH, BRAND_NAME } from "@/lib/brand";
import { Button } from "@/components/ui/button";

/** Static header shown while the session-aware header streams in. */
function HeaderFallback() {
  return (
    <header className="border-b border-navy-100 bg-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-lg bg-navy-900">
            <Image
              src={LOGO_PATH}
              alt="CORE REPUBLIC logo"
              width={40}
              height={40}
              className="h-10 w-10 object-contain"
            />
          </span>
          <span className="text-base font-bold tracking-wide text-navy-900">
            {BRAND_NAME}
          </span>
        </Link>
        <div className="ml-auto flex items-center gap-2">
          <Button asChild variant="ghost" size="sm">
            <Link href="/login">Log in</Link>
          </Button>
          <Button asChild variant="gold" size="sm">
            <Link href="/register">Register</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Suspense fallback={<HeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </>
  );
}
