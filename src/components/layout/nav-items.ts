/**
 * Shared public navigation structure for the desktop header and the
 * mobile drawer, so both menus always stay in sync.
 */
export const PROGRAMME_LINKS = [
  {
    href: "/academic-learning",
    label: "Academic Learning",
    description: "Primary, secondary and university subjects",
  },
  {
    href: "/technology-skills",
    label: "Technology Skills",
    description: "Coding, AI, robotics and digital literacy",
  },
  {
    href: "/professional-development",
    label: "Professional Development",
    description: "Career and life skills for adults",
  },
  {
    href: "/courses",
    label: "Course Catalogue",
    description: "Courses currently open for enrolment",
  },
] as const;

export const NAV_LINKS = [
  { href: "/about", label: "About" },
  { href: "/tutors", label: "Tutors" },
  { href: "/contact", label: "Contact" },
  { href: "/faq", label: "FAQ" },
] as const;
