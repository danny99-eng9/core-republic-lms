import Image from "next/image";
import Link from "next/link";
import { LOGO_PATH, BRAND_NAME } from "@/lib/brand";
import { getUserContext, homePathFor } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/programmes", label: "Programmes" },
  { href: "/courses", label: "Courses" },
  { href: "/technology-skills", label: "Technology Skills" },
  { href: "/tutors", label: "Tutors" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQ" },
];

export async function SiteHeader() {
  const ctx = await getUserContext();

  return (
    <header className="sticky top-0 z-40 border-b border-navy-100 bg-white/95 backdrop-blur">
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

        <nav
          aria-label="Main navigation"
          className="ml-6 hidden items-center gap-5 lg:flex"
        >
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-ink/80 hover:text-navy-900"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          {ctx ? (
            <>
              <span className="hidden text-sm text-ink/70 sm:block">
                {ctx.fullName || ctx.email}
              </span>
              <Button asChild size="sm">
                <Link href={homePathFor(ctx)}>My dashboard</Link>
              </Button>
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild variant="gold" size="sm">
                <Link href="/register">Register</Link>
              </Button>
            </>
          )}
        </div>
      </div>
      <nav
        aria-label="Main navigation mobile"
        className="flex gap-4 overflow-x-auto border-t border-navy-50 px-4 py-2 lg:hidden"
      >
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="whitespace-nowrap text-sm font-medium text-ink/80"
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
