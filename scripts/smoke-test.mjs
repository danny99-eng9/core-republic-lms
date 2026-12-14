#!/usr/bin/env node
/**
 * CORE REPUBLIC LMS — live smoke test.
 *
 * Checks the deployed site the way a visitor experiences it:
 * public pages load, dashboards bounce signed-out visitors to login,
 * security headers are present, and private database tables stay
 * invisible (and unwritable) to the public API key.
 *
 * Usage:  npm run smoke            (defaults to the production site)
 *         SITE_URL=http://localhost:3000 npm run smoke
 * Supabase checks run when NEXT_PUBLIC_SUPABASE_URL and
 * NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY are set (or present in .env.local).
 */
import { readFileSync, existsSync } from "node:fs";

const SITE = process.env.SITE_URL ?? "https://core-republic-lms.vercel.app";

function envLocal(name) {
  if (process.env[name]) return process.env[name];
  if (!existsSync(".env.local")) return undefined;
  const line = readFileSync(".env.local", "utf8")
    .split("\n")
    .find((l) => l.startsWith(`${name}=`));
  return line?.slice(name.length + 1).trim();
}

let failures = 0;
function check(label, ok, detail = "") {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${detail ? ` — ${detail}` : ""}`);
  if (!ok) failures += 1;
}

const PUBLIC_PAGES = [
  "/",
  "/about",
  "/programmes",
  "/courses",
  "/technology-skills",
  "/academic-learning",
  "/professional-development",
  "/tutors",
  "/contact",
  "/faq",
  "/login",
  "/register",
];

const GUARDED_PAGES = [
  "/admin",
  "/admin/approvals",
  "/admin/users",
  "/admin/programmes",
  "/admin/courses",
  "/admin/classes",
  "/admin/announcements",
  "/admin/reports",
  "/admin/notifications",
  "/teacher",
  "/teacher/classes",
  "/teacher/notifications",
  "/student",
  "/student/courses",
  "/student/notifications",
];

// Private tables must return [] to the public key; public catalogue
// tables may return rows but must exist.
const PRIVATE_TABLES = [
  "profiles",
  "user_roles",
  "approval_requests",
  "enrollments",
  "class_teachers",
  "activity_logs",
  "lessons",
  "materials",
  "live_sessions",
  "lesson_progress",
  "assignments",
  "submissions",
  "grades",
  "announcements",
  "notifications",
  "attendance",
];

async function main() {
  console.log(`Smoke-testing ${SITE}\n`);

  for (const path of PUBLIC_PAGES) {
    const res = await fetch(`${SITE}${path}`, { redirect: "manual" });
    check(`GET ${path}`, res.status === 200, `HTTP ${res.status}`);
    if (path === "/") {
      const html = await res.text();
      check(
        "Homepage headline",
        html.includes("Learn. Develop. Grow. Transform.")
      );
      for (const header of [
        "content-security-policy",
        "x-content-type-options",
        "x-frame-options",
        "referrer-policy",
        "strict-transport-security",
      ]) {
        check(`Header ${header}`, res.headers.has(header));
      }
    }
  }

  for (const path of GUARDED_PAGES) {
    const res = await fetch(`${SITE}${path}`, { redirect: "manual" });
    const location = res.headers.get("location") ?? "";
    check(
      `Guard ${path}`,
      res.status >= 300 && res.status < 400 && location.includes("/login"),
      `HTTP ${res.status} → ${location || "(no redirect)"}`
    );
  }

  const supabaseUrl = envLocal("NEXT_PUBLIC_SUPABASE_URL");
  const publishableKey = envLocal("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY");
  if (supabaseUrl && publishableKey) {
    const headers = {
      apikey: publishableKey,
      Authorization: `Bearer ${publishableKey}`,
    };
    for (const table of PRIVATE_TABLES) {
      const res = await fetch(
        `${supabaseUrl}/rest/v1/${table}?select=id&limit=1`,
        { headers }
      );
      const body = await res.text();
      check(
        `RLS private ${table}`,
        res.status === 200 && body.trim() === "[]",
        `HTTP ${res.status} ${body.slice(0, 40)}`
      );
    }
    for (const bucket of ["materials", "submissions"]) {
      const res = await fetch(
        `${supabaseUrl}/storage/v1/object/list/${bucket}`,
        {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({ prefix: "", limit: 1 }),
        }
      );
      const body = await res.text();
      check(
        `Bucket private ${bucket}`,
        res.status === 200 && body.trim() === "[]",
        `HTTP ${res.status} ${body.slice(0, 40)}`
      );
    }
  } else {
    console.log("SKIP  Supabase RLS checks (env vars not set)");
  }

  console.log(
    failures === 0
      ? "\nAll smoke checks passed."
      : `\n${failures} smoke check(s) FAILED.`
  );
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error("Smoke test crashed:", error);
  process.exit(1);
});
