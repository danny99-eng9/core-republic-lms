/**
 * Shared public navigation structure for the desktop header and the
 * mobile drawer, so both menus always stay in sync.
 */
export const PROGRAMME_LINKS = [
  {
    href: "/academic-learning",
    label: "Academic Learning",
    description: "Children & teens: school subjects, African languages, exams",
  },
  {
    href: "/academic-learning#languages",
    label: "Nigerian Languages",
    description: "Igbo, Yoruba & Hausa — special emphasis, home & diaspora",
  },
  {
    href: "/technology-skills",
    label: "Technology Skills",
    description: "Children, teens & adults: coding, AI, robotics, digital skills",
  },
  {
    href: "/professional-development",
    label: "Professional Development",
    description: "Adults & professionals: career and life skills",
  },
  {
    href: "/courses",
    label: "Course Catalogue",
    description: "Courses currently open for enrolment",
  },
] as const;

export const ASSESSMENT_LINK = {
  href: "/contact#assessment",
  label: "Book a free assessment",
} as const;

export const NAV_LINKS = [
  { href: "/about", label: "About" },
  { href: "/tutors", label: "Tutors" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQ" },
] as const;
