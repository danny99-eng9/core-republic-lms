import Image from "next/image";
import Link from "next/link";
import { LOGO_PATH } from "@/lib/brand";
import { SignOutButton } from "@/features/auth/sign-out-button";
import { Bell } from "lucide-react";

export interface DashboardNavItem {
  href: string;
  label: string;
}

export function DashboardShell({
  area,
  nav,
  userName,
  userEmail,
  notificationsHref,
  unreadCount = 0,
  children,
}: {
  area: string;
  nav: DashboardNavItem[];
  userName: string;
  userEmail: string;
  notificationsHref?: string;
  unreadCount?: number;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-full flex-1 flex-col lg:flex-row">
      <aside className="bg-navy-950 text-white lg:min-h-screen lg:w-64 lg:shrink-0">
        <div className="flex items-center gap-3 px-5 py-5">
          <Image
            src={LOGO_PATH}
            alt="CORE REPUBLIC logo"
            width={40}
            height={40}
            className="h-10 w-10 object-contain"
          />
          <div>
            <p className="text-sm font-bold tracking-wide">CORE REPUBLIC</p>
            <p className="text-xs text-gold-300">{area}</p>
          </div>
        </div>
        <nav aria-label={`${area} navigation`} className="flex gap-1 overflow-x-auto px-3 pb-4 lg:flex-col lg:px-3">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-white/85 hover:bg-white/10 hover:text-white"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/"
            className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-white/60 hover:bg-white/10 hover:text-white"
          >
            ← Public website
          </Link>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col bg-mist">
        <div className="flex items-center justify-between gap-4 border-b border-navy-100 bg-white px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-navy-900">
              {userName || userEmail}
            </p>
            <p className="truncate text-xs text-ink/60">{userEmail}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {notificationsHref ? (
              <Link
                href={notificationsHref}
                aria-label={
                  unreadCount > 0
                    ? `Notifications, ${unreadCount} unread`
                    : "Notifications"
                }
                className="relative rounded-lg border border-navy-100 bg-white p-2 text-navy-900 hover:bg-mist"
              >
                <Bell className="h-5 w-5" aria-hidden />
                {unreadCount > 0 ? (
                  <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold-500 px-1 text-[11px] font-bold text-navy-950">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                ) : null}
              </Link>
            ) : null}
            <SignOutButton />
          </div>
        </div>
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
          {children}
        </main>
      </div>
    </div>
  );
}
