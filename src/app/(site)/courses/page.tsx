import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/layout/page-hero";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import type { PublicCourse } from "@/lib/courses";
import { CourseCatalogue } from "@/features/courses/course-catalogue";

export const metadata: Metadata = {
  title: "Course Catalogue — Explore Courses",
  description:
    "Explore CORE REPUBLIC courses for children, teenagers, adults and professionals. Book a free assessment & diagnostic test; for fees and more details contact +234 810 434 0258.",
};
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
        intro="Courses currently open at CORE REPUBLIC for children & teenagers and adults & professionals. Explore first, book a free assessment & diagnostic test, then register to enrol. For fees and more details, contact us on +234 810 434 0258."
      />
      <Section>
        {courses.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-navy-200 bg-mist px-6 py-12 text-center">
            <h2 className="text-lg font-semibold text-navy-900">
              New courses are being added
            </h2>
            <p className="mt-2 text-sm text-ink/70">
              The catalogue is managed by the CORE REPUBLIC team and new
              classes open regularly. Meanwhile, explore our programmes,
              book a free assessment &amp; diagnostic test, or create your
              account so you are ready to enrol as soon as your course opens.
              For fees and more details, call or WhatsApp +234 810 434 0258.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button asChild variant="gold">
                <Link href="/programmes">Explore programmes</Link>
              </Button>
              <Button asChild variant="outline" className="bg-white">
                <Link href="/contact#assessment">Book a free assessment</Link>
              </Button>
              <Button asChild variant="outline" className="bg-white">
                <Link href="/register">Register</Link>
              </Button>
            </div>
          </div>
        ) : (
          <CourseCatalogue courses={courses} />
        )}
      </Section>
    </>
  );
}
