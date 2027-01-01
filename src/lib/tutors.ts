/**
 * Public tutor profiles for /tutors and the homepage tutors section.
 *
 * Only real, admin-verified profiles confirmed by the CORE REPUBLIC
 * team belong here. NEVER invent people or credentials. More profiles
 * are added as more teachers join.
 */
export interface TutorProfile {
  name: string;
  /** Role at CORE REPUBLIC, e.g. "CEO, CORE Republic". */
  role?: string;
  /** Headline specialisms line. */
  headline?: string;
  credentials: string;
  subjects: string[];
  /** Bio paragraphs. */
  bio: string[];
  /** Optional photo path under public/, e.g. "/images/jane-doe.jpg". */
  photo?: string;
  /** Featured profiles render as a large lead card. */
  featured?: boolean;
}

export const TUTORS: TutorProfile[] = [
  {
    name: "Mr. Olusola Onyenekan",
    role: "CEO, CORE Republic · Consultant and Visionary Leader",
    headline:
      "An Eximious Educator | English Language Specialist | Public Speaking & Writing Coach",
    credentials: "TEFL-certified educator · Over a decade of experience",
    subjects: ["English Language", "Public Speaking", "Writing"],
    bio: [
      "An accomplished and passionate educator with over a decade of experience impacting young minds and professionals across different spheres of life.",
      "He is deeply committed to professionalism, meaningful relationships, and excellence in education. His teaching approach is highly interactive, engaging, and learner-centred, creating an environment where students are encouraged to think critically, express themselves confidently, and reach their full potential.",
      "He specialises in English Language, Public Speaking, and Writing, equipping learners with the communication skills and confidence required to thrive academically, professionally, and socially.",
      "A TEFL-certified educator, he has also had the privilege of teaching and engaging tutors across different parts of the world, contributing to global learning and professional development.",
      "His passion goes beyond teaching; he is committed to developing people, building capacity, and transforming futures through education.",
    ],
    photo: "/images/olusola-onyenekan.jpg",
    featured: true,
  },
];
