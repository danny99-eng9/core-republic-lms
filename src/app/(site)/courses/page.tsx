import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/layout/page-hero";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Course Catalogue" };
export const instant = false;

interface CourseRow {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  level: string | null;
  programs: { name: string } | null;
}

async function getPublicCourses(): Promise<CourseRow[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("courses")
      .select("id, title, slug, description, level, programs(name)")
      .eq("is_public", true)
      .eq("is_archived", false)
      .order("title");
    if (error) return [];
    return (data ?? []) as unknown as CourseRow[];
  } catch {
    return [];
  }
}

export default async function CoursesPage() {
  const courses = await getPublicCourses();

  return (
    <>
      <PageHero
        title="Course catalogue"
        intro="Courses currently open at CORE REPUBLIC. Create an account to enrol — our team reviews every registration."
      />
      <Section>
        {courses.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-navy-200 bg-mist px-6 py-12 text-center">
            <h2 className="text-lg font-semibold text-navy-900">
              New courses are being added
            </h2>
            <p className="mt-2 text-sm text-ink/70">
              The catalogue is managed by the CORE REPUBLIC team and new
              classes open regularly. Create your account now so you are ready
              to enrol as soon as your course opens.
            </p>
            <Button asChild variant="gold" className="mt-6">
              <Link href="/register">Create your account</Link>
            </Button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {courses.map((course) => (
              <Card key={course.id}>
                <CardContent>
                  {course.programs?.name ? (
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold-700">
                      {course.programs.name}
                    </p>
                  ) : null}
                  <h2 className="mt-1 text-lg font-bold text-navy-900">
                    {course.title}
                  </h2>
                  {course.level ? (
                    <p className="mt-1 text-xs text-ink/60">{course.level}</p>
                  ) : null}
                  {course.description ? (
                    <p className="mt-3 line-clamp-3 text-sm text-ink/75">
                      {course.description}
                    </p>
                  ) : null}
                  <Button asChild variant="outline" size="sm" className="mt-5">
                    <Link href={`/courses/${course.slug}`}>View course</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </Section>
    </>
  );
}
