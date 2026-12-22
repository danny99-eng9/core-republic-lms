import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { PageHero, Section } from "@/components/layout/page-hero";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";
import { COURSE_DETAIL_EXTRAS, type PublicCourse } from "@/lib/courses";

export const instant = false;

async function getCourse(slug: string): Promise<PublicCourse | null> {
  try {
    const supabase = await createClient();
    const { data } = await supabase
      .from("courses")
      .select("id, title, slug, description, level, programs(name)")
      .eq("slug", slug)
      .eq("is_public", true)
      .eq("is_archived", false)
      .maybeSingle();
    return (data as unknown as PublicCourse) ?? null;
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

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold text-navy-900">{title}</h2>
      <div className="mt-2 text-sm leading-relaxed text-ink/80">{children}</div>
    </section>
  );
}

const FALLBACK =
  "Full details are confirmed by the CORE REPUBLIC team after enrolment.";

export default async function CourseDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();

  // Optional real detail fields, filled per course in src/lib/courses.ts.
  const extras = COURSE_DETAIL_EXTRAS[course.slug] ?? {};

  const facts: [string, string][] = [
    ["Level", course.level ?? FALLBACK],
    [
      "Format",
      "Interactive online learning — personalised one-on-one and group classes with experienced, professional tutors.",
    ],
    ["Duration", extras.duration ?? FALLBACK],
    ["Schedule", extras.schedule ?? FALLBACK],
  ];

  return (
    <>
      <PageHero
        title={course.title}
        intro={course.programs?.name ?? undefined}
      />
      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
          <div className="max-w-3xl">
            {course.description ? (
              <p className="whitespace-pre-line text-ink/85">
                {course.description}
              </p>
            ) : (
              <p className="text-ink/70">
                Full details for this course are provided after enrolment.
              </p>
            )}

            <DetailSection title="Curriculum outline">
              {extras.curriculumOutline?.length ? (
                <ol className="list-decimal space-y-1.5 pl-5">
                  {extras.curriculumOutline.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ol>
              ) : (
                <p>{FALLBACK}</p>
              )}
            </DetailSection>

            <DetailSection title="Outcomes">
              {extras.outcomes?.length ? (
                <ul className="space-y-1.5">
                  {extras.outcomes.map((item) => (
                    <li key={item} className="flex gap-2">
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-gold-600"
                        aria-hidden
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>{FALLBACK}</p>
              )}
            </DetailSection>
          </div>

          <aside>
            <Card className="surface-parchment lg:sticky lg:top-24">
              <CardContent>
                <h2 className="text-base font-bold text-navy-900">
                  Course details
                </h2>
                <dl className="mt-4 space-y-4">
                  {facts.map(([label, value]) => (
                    <div
                      key={label}
                      className="surface-recessed rounded-xl px-3.5 py-2.5"
                    >
                      <dt className="text-xs font-semibold uppercase tracking-wider text-gold-700">
                        {label}
                      </dt>
                      <dd className="mt-1 text-sm text-ink/85">{value}</dd>
                    </div>
                  ))}
                </dl>
                <Button asChild variant="gold" className="mt-6 w-full">
                  <Link href="/register">Create an account to enrol</Link>
                </Button>
                <Button asChild variant="outline" className="mt-3 w-full">
                  <Link href="/courses">Back to catalogue</Link>
                </Button>
              </CardContent>
            </Card>
          </aside>
        </div>
      </Section>
    </>
  );
}
