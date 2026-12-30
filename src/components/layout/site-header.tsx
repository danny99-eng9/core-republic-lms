import Image from "next/image";
import Link from "next/link";
import { LOGO_PATH, BRAND_NAME } from "@/lib/brand";
import { getUserContext, homePathFor } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { ProgrammesDropdown } from "@/components/layout/programmes-dropdown";
import { ASSESSMENT_LINK, NAV_LINKS } from "@/components/layout/nav-items";

export async function SiteHeader() {
  const ctx = await getUserContext();
  const dashboardHref = ctx ? homePathFor(ctx) : null;

  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-white/95 backdrop-blur">
      <div className="relative mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-navy-900">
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

        <nav
          aria-label="Main navigation"
          className="ml-4 hidden items-center gap-5 lg:flex xl:ml-6"
        >
          <Link
            href="/about"
            className="text-sm font-medium text-ink/80 transition hover:text-navy-900"
          >
            About
          </Link>
          <ProgrammesDropdown />
          <Link
            href={ASSESSMENT_LINK.href}
            className="text-sm font-semibold text-gold-700 transition hover:text-navy-900"
          >
            {ASSESSMENT_LINK.label}
          </Link>
          {NAV_LINKS.filter((item) => item.href !== "/about").map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-ink/80 transition hover:text-navy-900"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          {ctx ? (
            <>
              <span className="hidden max-w-44 truncate text-sm text-ink/70 xl:block">
                {ctx.fullName || ctx.email}
              </span>
              <Button asChild size="sm" className="hidden sm:inline-flex">
                <Link href={dashboardHref ?? "/login"}>My dashboard</Link>
              </Button>
            </>
          ) : (
            <>
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="hidden sm:inline-flex"
              >
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild variant="gold" size="sm">
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}
          <MobileMenu dashboardHref={dashboardHref} />
        </div>
      </div>
    </header>
  );
}
