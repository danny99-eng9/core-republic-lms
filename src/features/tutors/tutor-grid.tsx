import Image from "next/image";
import { GraduationCap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { TutorProfile } from "@/lib/tutors";

/**
 * Responsive instructor profile grid. Renders real profiles from
 * src/lib/tutors.ts when the team adds them; renders nothing while
 * the list is empty (the page shows the assignment note instead).
 */
export function TutorGrid({ tutors }: { tutors: TutorProfile[] }) {
  if (tutors.length === 0) return null;

  return (
    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {tutors.map((tutor) => (
        <Card
          key={tutor.name}
          className="transition duration-300 hover:-translate-y-1 hover:shadow-xl"
        >
          <CardContent>
            {tutor.photo ? (
              <Image
                src={tutor.photo}
                alt={`Portrait of ${tutor.name}`}
                width={160}
                height={160}
                className="h-20 w-20 rounded-full object-cover ring-2 ring-gold-200"
              />
            ) : (
              <span
                aria-hidden
                className="flex h-20 w-20 items-center justify-center rounded-full bg-navy-900 text-gold-400 ring-2 ring-gold-200"
              >
                <GraduationCap className="h-9 w-9" />
              </span>
            )}
            <h2 className="mt-4 text-lg font-bold text-navy-900">
              {tutor.name}
            </h2>
            <p className="mt-0.5 text-sm font-medium text-gold-700">
              {tutor.credentials}
            </p>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {tutor.subjects.map((subject) => (
                <li
                  key={subject}
                  className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-navy-900"
                >
                  {subject}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm leading-relaxed text-ink/75">
              {tutor.bio}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
