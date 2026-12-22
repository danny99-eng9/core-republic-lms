"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  COURSE_CATEGORIES,
  courseCategory,
  type CourseCategory,
  type PublicCourse,
} from "@/lib/courses";
import { cn } from "@/lib/utils";

/**
 * Search + category filter over the real public course list.
 * Filtering is client-side over data fetched on the server.
 */
export function CourseCatalogue({ courses }: { courses: PublicCourse[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CourseCategory | "all">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return courses.filter((course) => {
      if (category !== "all" && courseCategory(course) !== category) {
        return false;
      }
      if (!q) return true;
      const haystack =
        `${course.title} ${course.programs?.name ?? ""} ${course.level ?? ""} ${course.description ?? ""}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [courses, query, category]);

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div
          role="tablist"
          aria-label="Filter courses by category"
          className="surface-recessed flex flex-wrap gap-1 rounded-full p-1"
        >
          {COURSE_CATEGORIES.map((tab) => (
            <button
              key={tab.value}
              role="tab"
              aria-selected={category === tab.value}
              onClick={() => setCategory(tab.value)}
              className={cn(
                "relative rounded-full px-4 py-2 text-sm font-medium transition-colors",
                category === tab.value
                  ? "font-semibold text-white"
                  : "text-navy-900 hover:text-gold-700"
              )}
            >
              {category === tab.value ? (
                <motion.span
                  layoutId="course-category-thumb"
                  aria-hidden
                  transition={{ type: "spring", stiffness: 420, damping: 34, mass: 0.7 }}
                  className="thumb-navy absolute inset-0 rounded-full"
                />
              ) : null}
              <span className="relative z-10">{tab.label}</span>
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/50"
            aria-hidden
          />
          <Input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses…"
            aria-label="Search courses"
            className="pl-9"
          />
        </div>
      </div>

      <p className="mt-4 text-sm text-ink/60" role="status">
        {filtered.length} {filtered.length === 1 ? "course" : "courses"}
        {category !== "all" || query ? " match your filters" : " open now"}
      </p>

      {filtered.length === 0 ? (
        <div className="surface-recessed mx-auto mt-8 max-w-xl rounded-2xl border-dashed px-6 py-12 text-center">
          <h2 className="text-lg font-semibold text-navy-900">
            No courses match
          </h2>
          <p className="mt-2 text-sm text-ink/70">
            Try a different search or category — or create your account so you
            are ready when new classes open.
          </p>
          <Button
            variant="outline"
            className="mt-6"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
          >
            Clear search &amp; filters
          </Button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => (
            <Card key={course.id} className="surface-raised-lift hover:-translate-y-1">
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
    </div>
  );
}
