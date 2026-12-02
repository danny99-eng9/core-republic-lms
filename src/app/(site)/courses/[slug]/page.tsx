import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero, Section } from "@/components/layout/page-hero";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
export const instant = false;


interface CourseRow {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  level: string | null;
  programs: { name: string } | null;
}

async function getCourse(slug: string): Promise<CourseRow | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("courses")
      .select("id, title, slug, description, level, programs(name)")
      .eq("slug", slug)
      .eq("is_public", true)
      .eq("is_archived", false)
      .maybeSingle();
    return (data as unknown as CourseRow) ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourse(slug);
  return { title: course ? course.title : "Course" };
}

export default async function CourseDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  return (
    <>
      <PageHero
        title={course.title}
        intro={course.programs?.name ?? undefined}
      />
      <Section>
        <div className="max-w-3xl">
          {course.level ? (
            <p className="text-sm font-medium text-gold-700">{course.level}</p>
          ) : null}
          {course.description ? (
            <p className="mt-4 whitespace-pre-line text-ink/85">
              {course.description}
            </p>
          ) : (
            <p className="mt-4 text-ink/70">
              Full details for this course are provided after enrolment.
            </p>
          )}
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild variant="gold">
              <Link href="/register">Create an account to enrol</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/courses">Back to catalogue</Link>
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
