/**
 * Public course catalogue helpers.
 *
 * Categories are derived from the real programme/course names managed by
 * the CORE REPUBLIC team — no schema change or migration needed. A
 * course whose name matches no category still appears under "All".
 */

export interface PublicCourse {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  level: string | null;
  programs: { name: string } | null;
}

export type CourseCategory = "academic" | "technology" | "professional";

export const COURSE_CATEGORIES: { value: CourseCategory | "all"; label: string }[] = [
  { value: "all", label: "All courses" },
  { value: "academic", label: "Academic" },
  { value: "technology", label: "Technology" },
  { value: "professional", label: "Professional" },
];

const CATEGORY_KEYWORDS: Record<CourseCategory, string[]> = {
  technology: [
    "technology", "coding", "programming", "robotic", "artificial intelligence",
    " ai ", "digital", "web design", "graphic", "video editing", "computer",
    "cyber", "data",
  ],
  professional: [
    "professional", "career", "business", "leadership", "public speaking",
    "communication", "critical thinking", "creative writing", "study skills",
    "problem-solving", "management", "entrepreneur",
  ],
  academic: [
    "academic", "grade", "primary", "secondary", "university", "mathematics",
    "maths", "english", "literature", "physics", "chemistry", "biology",
    "history", "science", "yoruba", "igbo", "hausa", "language",
  ],
};

export function courseCategory(course: PublicCourse): CourseCategory | null {
  const haystack = ` ${course.programs?.name ?? ""} ${course.title} `.toLowerCase();
  // Technology/professional checked first: e.g. "Coding" is also a subject.
  for (const category of ["technology", "professional", "academic"] as const) {
    if (CATEGORY_KEYWORDS[category].some((k) => haystack.includes(k))) {
      return category;
    }
  }
  return null;
}

/**
 * Optional per-course detail fields for /courses/[slug], keyed by slug.
 * TODO(content): fill in real duration / curriculum outline / outcomes /
 * schedule per course as the team confirms them. Anything left out falls
 * back to an honest "provided after enrolment" message on the page —
 * never invent syllabus details here.
 */
export interface CourseDetailExtras {
  duration?: string;
  curriculumOutline?: string[];
  outcomes?: string[];
  schedule?: string;
}

export const COURSE_DETAIL_EXTRAS: Record<string, CourseDetailExtras> = {
  // Example shape (do not publish invented details):
  // "mathematics-grade-4": {
  //   duration: "…",
  //   curriculumOutline: ["…"],
  //   outcomes: ["…"],
  //   schedule: "…",
  // },
};
