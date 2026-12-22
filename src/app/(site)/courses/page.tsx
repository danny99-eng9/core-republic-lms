import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/layout/page-hero";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import type { PublicCourse } from "@/lib/courses";
import { CourseCatalogue } from "@/features/courses/course-catalogue";

export const metadata: Metadata = { title: "Course Catalogue" };
export const instant = false;

async function getPublicCourses(): Promise<PublicCourse[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("courses")
      .select("id, title, slug, description, level, programs(name)")
      .eq("is_public", true)
      .eq("is_archived", false)
      .order("title");
    if (error) return [];
    return (data ?? []) as unknown as PublicCourse[];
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
          <CourseCatalogue courses={courses} />
        )}
      </Section>
    </>
  );
}
