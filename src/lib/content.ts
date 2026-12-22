/**
 * Public content taken from the official CORE REPUBLIC flyer (2026).
 * Nothing here is invented: no testimonials, statistics or partnerships.
 */

export const SUBJECTS = [
  "Mathematics",
  "English Language",
  "Literature",
  "Physics",
  "Chemistry",
  "Biology",
  "History",
  "Coding",
  "Yoruba",
  "Igbo",
  "Hausa",
] as const;

/**
 * Concise subject previews for the homepage micro-cards. Generic topic
 * descriptions only — levels follow the flyer (primary, secondary and
 * university-level support, U.S. Curriculum).
 */
export const SUBJECT_DETAILS: Record<(typeof SUBJECTS)[number], string> = {
  Mathematics: "Number, algebra, geometry and problem-solving",
  "English Language": "Reading, writing, grammar and comprehension",
  Literature: "Stories, poetry, drama and literary analysis",
  Physics: "Motion, energy, electricity and how things work",
  Chemistry: "Matter, reactions and the elements around us",
  Biology: "Living things, the human body and ecosystems",
  History: "People, places and events that shaped our world",
  Coding: "Programming logic, projects and creative problem-solving",
  Yoruba: "Language, culture and confident conversation",
  Igbo: "Language, culture and confident conversation",
  Hausa: "Language, culture and confident conversation",
};

export const TECHNOLOGY_SKILLS = [
  "Coding & Programming",
  "Artificial Intelligence (AI) Fundamentals",
  "Robotics",
  "Digital Literacy",
  "Computer Applications",
  "Graphic Design",
  "Video Editing",
  "Web Design",
  "Cyber Safety & Internet Skills",
] as const;

export const LIFE_SKILLS = [
  "Public Speaking",
  "Creative Writing",
  "Critical Thinking",
  "Leadership Development",
  "Communication Skills",
  "Study Skills",
  "Problem-Solving",
] as const;

export const WHY_CHOOSE_US = [
  "U.S. Curriculum",
  "Experienced & Professional Tutors",
  "Personalized One-on-One and Group Classes",
  "Interactive Online Learning",
  "Excellence-Driven Teaching with Global Standards",
] as const;

export const LEARNING_CATEGORIES = [
  "Primary school learner",
  "Secondary school learner",
  "University student",
  "Independent learner",
  "Working professional",
] as const;

export const FAQS = [
  {
    question: "Who can learn at CORE REPUBLIC?",
    answer:
      "Children, teenagers, university students, independent learners, adults and working professionals. Programmes are organised by learning category rather than assuming every learner follows a traditional school structure.",
  },
  {
    question: "Are classes one-on-one or in groups?",
    answer:
      "Both. CORE REPUBLIC offers personalised one-on-one classes and group classes, delivered through interactive online learning.",
  },
  {
    question: "What curriculum do you follow?",
    answer:
      "Academic programmes follow the U.S. Curriculum, taught by experienced and professional tutors to global standards.",
  },
  {
    question: "How do I enrol?",
    answer:
      "Create an account on this platform. Your account is reviewed by our team, and once approved you can sign in, view your classes and begin learning.",
  },
  {
    question: "How are live classes held?",
    answer:
      "Live classes are held online through meeting links (such as Google Meet or Zoom) that appear in your class timetable once you are enrolled.",
  },
  {
    question: "How do I contact CORE REPUBLIC?",
    answer: "Call us on 08104340258, or use the contact page on this website.",
  },
] as const;
