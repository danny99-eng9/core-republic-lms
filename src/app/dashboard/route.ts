import { NextResponse, type NextRequest } from "next/server";
import { getUserContext, homePathFor } from "@/lib/auth/session";

/**
 * /dashboard is a friendly entry point, not a page of its own:
 * signed-in users go to their role home (or pending-approval),
 * everyone else goes to log in. A route handler (not a page) so the
 * redirect is a real HTTP 307 rather than a streamed client redirect.
 */
export async function GET(request: NextRequest) {
  const ctx = await getUserContext();
  const destination = ctx ? homePathFor(ctx) : "/login";
  return NextResponse.redirect(new URL(destination, request.url));
}
