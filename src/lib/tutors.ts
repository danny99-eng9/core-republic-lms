/**
 * Public tutor profiles for /tutors.
 *
 * TODO(content): add real, admin-verified tutor profiles here as the
 * CORE REPUBLIC team confirms them (name, credentials, subjects, bio,
 * optional photo under public/). NEVER invent people or credentials.
 * While this list is empty, /tutors shows the honest assignment note.
 */
export interface TutorProfile {
  name: string;
  credentials: string;
  subjects: string[];
  bio: string;
  /** Optional photo path under public/, e.g. "/tutors/jane-doe.jpg". */
  photo?: string;
}

export const TUTORS: TutorProfile[] = [];
