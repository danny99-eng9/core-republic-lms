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
  {
    name: "Naomi Ojeagbase Omolegho",
    headline:
      "An Accomplished Educator | Mathematics & Science Specialist | Early Childhood Learning Coach",
    credentials:
      "Early childhood & foundational learning · Mathematics and science",
    subjects: [
      "Mathematics",
      "Phonics",
      "Learning-to-Read",
      "Biology",
      "Chemistry",
    ],
    bio: [
      "A dedicated and passionate educator with a strong commitment to nurturing young minds and laying a solid foundation for lifelong learning.",
      "Naomi is passionate about helping children discover their abilities, develop essential academic skills, and build confidence in their learning journey. She specialises in Mathematics, Phonics, Learning-to-Read, Biology, and Chemistry, with a focus on making learning engaging, accessible, and impactful.",
      "Her teaching approach is interactive, engaging, and learner-centred, incorporating age-appropriate activities and practical strategies that make learning enjoyable, meaningful, and effective. She creates a supportive learning environment where every child is encouraged to explore, ask questions, think critically, express themselves, and reach their full academic potential.",
      "Her passion extends beyond classroom instruction; she is deeply committed to inspiring young learners, building capacity, strengthening foundational knowledge, and shaping brighter futures through quality education.",
    ],
    photo: "/images/naomi-ojeagbase-omolegho.jpg",
    featured: true,
  },
  {
    name: "Joshua Ekedozie",
    headline:
      "Experienced Educator | French & English Language Specialist | Science & Medical Sciences Tutor",
    credentials:
      "Over five years of teaching experience · Fluent in English, French, and Hausa",
    subjects: [
      "French",
      "English",
      "Science",
      "Medical Sciences",
      "DELF Examination Preparation",
    ],
    bio: [
      "An experienced and dedicated educator with over five years of teaching experience, specialising in French, English, Science, and Medical Sciences. He provides tailored instruction and academic support to learners across different age groups and academic levels, including medical, nursing, physiotherapy, and physiology students.",
      "His teaching approach is interactive, practical, and student-centred, with a strong emphasis on simplifying complex concepts, developing language proficiency, and improving academic performance. He also supports learners preparing for DELF examinations and those seeking to strengthen their conversational, written, and spoken language skills.",
      "Fluent in English, French, and Hausa, Joshua is passionate about making learning accessible, building student confidence, and equipping learners with the knowledge and skills needed to excel academically and professionally.",
    ],
    photo: "/images/joshua-ekedozie.jpg",
    featured: true,
  },
];
