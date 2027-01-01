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
 * university-level support, multiple curricula).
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
  "U.S., UK, Canadian, Nigerian and other curricula supported",
  "Free assessment & diagnostic test — one of our specialities",
  "Special exam preparation: IGCSE, GCSE, A-Levels, SAT, ACT and more",
  "Experienced & Professional Tutors",
  "Personalized One-on-One and Group Classes",
  "Interactive Online Learning",
  "Excellence-Driven Teaching with Global Standards",
] as const;

/** Curricula CORE REPUBLIC supports — not U.S. only (owner direction, Dec 2026). */
export const CURRICULA = [
  "U.S. curriculum",
  "UK curriculum",
  "Canadian curriculum",
  "Nigerian curriculum",
  "And more — ask us about your child's curriculum",
] as const;

/** Special exam preparation support, grouped by country. No pass-rate guarantees. */
export const EXAM_PREPARATION_GROUPS = [
  { country: "UK", exams: ["IGCSE", "GCSE", "A-Levels", "11+ entrance"] },
  { country: "US", exams: ["SAT", "ACT", "AP (Advanced Placement)"] },
  {
    country: "Canada",
    exams: ["Provincial curriculum support", "Ontario OSSLT / EQAO-style assessments"],
  },
  { country: "Nigeria", exams: ["WAEC", "NECO", "JAMB"] },
] as const;

/** African language classes — a dedicated offer for families at home and abroad. */
export const AFRICAN_LANGUAGES = ["Igbo", "Yoruba", "Hausa"] as const;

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
      "Children and teenagers, university students, independent learners, adults and working professionals. Programmes are separated by audience — children & teens on one side, adults & professionals on the other — so you only see what fits your learner.",
  },
  {
    question: "How much are the fees?",
    answer:
      "Fees depend on the programme, class type (one-on-one or group) and schedule, so we confirm them with you directly rather than listing prices here. For fees and more details, call or WhatsApp us on +234 810 434 0258 (08104340258) and we will talk you through the options for your learner.",
  },
  {
    question: "What is the free assessment / diagnostic test, and how do I book one?",
    answer:
      "Assessment and diagnostic testing is one of our specialities — and it is free, with no charge. Before classes begin, we check the learner's current level, strengths and gaps so we can place them in the right class and plan what to teach first. To book, use the 'Book an assessment' button on this website, or call/WhatsApp +234 810 434 0258.",
  },
  {
    question: "Which curricula do you support?",
    answer:
      "Not just the U.S. curriculum — we also support the UK, Canadian and Nigerian curricula, and more. Tell us which curriculum your child is studying and we will confirm how we can support it.",
  },
  {
    question: "Do you prepare students for special exams like IGCSE?",
    answer:
      "Yes. We offer special exam preparation support across countries — UK: IGCSE, GCSE, A-Levels and 11+; US: SAT, ACT and AP; Canada: provincial curriculum and Ontario OSSLT/EQAO-style assessment support; Nigeria: WAEC, NECO and JAMB. Contact us on +234 810 434 0258 to discuss your child's exam, timeline and current level — we will be honest about what preparation can achieve in the time available.",
  },
  {
    question: "Do you teach African languages?",
    answer:
      "Yes — Yoruba, Igbo and Hausa classes are a dedicated part of our children's programmes, especially for African families living abroad who want their children to speak their home language with confidence. Classes cover language, culture and conversation at the learner's level.",
  },
  {
    question: "Are classes one-on-one or in groups?",
    answer:
      "Both. CORE REPUBLIC offers personalised one-on-one classes and small group classes, delivered through interactive online learning.",
  },
  {
    question: "When are classes held?",
    answer:
      "Class schedules are agreed around the learner — including families in different time zones. Once enrolled, your timetable and live class links appear in your dashboard. Call or WhatsApp +234 810 434 0258 to discuss times that work for you.",
  },
  {
    question: "How do I register and enrol?",
    answer:
      "Explore the programmes first, then book an assessment or register straight away using the Register button on this website. Your account is reviewed by our team; once approved, you sign in, complete enrolment into your class, and start learning. Parents can register and manage the account for their child.",
  },
  {
    question: "What happens if my child misses a lesson?",
    answer:
      "Let us know as early as you can on +234 810 434 0258 and we will agree the best way to catch up, which may include lesson materials, assignments or a rescheduled session depending on the class type.",
  },
  {
    question: "How do cancellations work?",
    answer:
      "Cancellation and rescheduling terms depend on your programme and class type, and are confirmed with you when you enrol. If you need to cancel or move a class, contact us on +234 810 434 0258 as early as possible and we will help.",
  },
  {
    question: "How do you keep children safe online?",
    answer:
      "Safeguarding matters to us. Tutor accounts on this platform are created and verified by the CORE REPUBLIC administration team — tutors cannot simply sign themselves up to teach your child. Classes run through the platform's timetable and meeting links, and parents manage their child's account, and children's data is protected and never sold — see our Privacy & Data Protection page (/privacy). For our full safeguarding approach, contact us on +234 810 434 0258.",
  },
  {
    question: "Who will teach my child?",
    answer:
      "Experienced and professional tutors who specialise in their subjects. We are a growing team, so tutor profiles are being added to this website as more teachers join; when you enrol, your assigned tutor is confirmed with you and appears in your dashboard.",
  },
  {
    question: "How are live classes held?",
    answer:
      "Live classes are held online through meeting links (such as Google Meet or Zoom) that appear in your class timetable once you are enrolled, alongside lessons, materials, assignments and progress in your dashboard.",
  },
  {
    question: "How do I contact CORE REPUBLIC?",
    answer:
      "Call or WhatsApp us on +234 810 434 0258 (08104340258), or use the contact page on this website.",
  },
] as const;
