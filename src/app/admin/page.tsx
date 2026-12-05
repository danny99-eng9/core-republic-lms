import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Administrator Overview" };
export const instant = false;

export default async function AdminOverviewPage() {
  const supabase = await createClient();
  const [pendingRes, usersRes, programsRes, coursesRes] = await Promise.all([
    supabase
      .from("approval_requests")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("programs").select("id", { count: "exact", head: true }),
    supabase.from("courses").select("id", { count: "exact", head: true }),
  ]);
  const pending = pendingRes.count ?? 0;
  const users = usersRes.count ?? 0;
  const programs = programsRes.count ?? 0;
  const courses = coursesRes.count ?? 0;

  const stats = [
    { label: "Registrations awaiting approval", value: pending, href: "/admin/approvals" },
    { label: "Registered users", value: users, href: "/admin/users" },
    { label: "Programmes", value: programs, href: "/admin/programmes" },
    { label: "Courses", value: courses, href: "/admin/courses" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">Platform overview</h1>
        <p className="mt-1 text-sm text-ink/70">
          Live figures from the CORE REPUBLIC database.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="pt-6">
              <p className="text-3xl font-bold text-navy-900">{stat.value}</p>
              <p className="mt-1 text-sm text-ink/70">{stat.label}</p>
              {stat.href ? (
                <Button asChild variant="outline" size="sm" className="mt-4">
                  <Link href={stat.href}>Review now</Link>
                </Button>
              ) : null}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Getting started</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal space-y-2 pl-5 text-sm text-ink/80">
            <li>
              Review new registrations under{" "}
              <Link href="/admin/approvals" className="font-medium text-navy-800 underline">
                Registration approvals
              </Link>
              .
            </li>
            <li>
              Programmes, courses and classes are managed here as Phase 2 of
              the build is completed; anything you add appears in the public
              catalogue automatically.
            </li>
          </ol>
        </CardContent>
      </Card>
    </div>
  );
}
