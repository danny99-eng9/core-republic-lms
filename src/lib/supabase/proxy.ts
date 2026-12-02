import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Session refresh for the Next.js proxy (formerly middleware).
 * This is an optimistic first line only — the real authorization boundary
 * is server-side checks plus PostgreSQL Row Level Security.
 */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    // Supabase not configured yet (early local development): pass through.
    return response;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  // IMPORTANT: getUser() revalidates the session with the Supabase server.
  // Do not replace with getSession(), which trusts the cookie alone.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Optimistic route protection: dashboard areas require a session.
  // (Full role/approval authorization happens server-side in each layout.)
  const { pathname } = request.nextUrl;
  const isDashboardPath = /^\/(student|teacher|admin)(\/|$)/.test(pathname);
  if (!user && isDashboardPath) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    const redirectResponse = NextResponse.redirect(loginUrl);
    response.cookies.getAll().forEach((cookie) =>
      redirectResponse.cookies.set(cookie)
    );
    return redirectResponse;
  }

  return response;
}
