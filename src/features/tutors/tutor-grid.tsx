"use client";

import { useState } from "react";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import type { TutorProfile } from "@/lib/tutors";

export function initials(name: string): string {
  return name
    .replace(/^(Mr|Mrs|Miss|Ms|Dr)\.?\s+/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

/**
 * Portrait with a graceful initials fallback: if the photo file is
 * missing (e.g. not yet uploaded to the repo), no broken-image icon
 * is ever shown.
 */
export function TutorPhoto({
  tutor,
  className,
  width,
  height,
}: {
  tutor: TutorProfile;
  className: string;
  width: number;
  height: number;
}) {
  const [failed, setFailed] = useState(false);
  if (!tutor.photo || failed) {
    return (
      <span
        aria-hidden
        className={`flex items-center justify-center bg-navy-900 font-bold text-gold-400 ${className}`}
      >
        {initials(tutor.name)}
      </span>
    );
  }
  return (
    <Image
      src={tutor.photo}
      alt={`Portrait of ${tutor.name}`}
      width={width}
      height={height}
      onError={() => setFailed(true)}
      className={`object-cover object-top ${className}`}
    />
  );
}

export function SubjectChips({ subjects }: { subjects: string[] }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5">
      {subjects.map((subject) => (
        <li
          key={subject}
          className="rounded-full bg-mist px-2.5 py-1 text-xs font-medium text-navy-900"
        >
          {subject}
        </li>
      ))}
    </ul>
  );
}

export function FeaturedTutorCard({ tutor }: { tutor: TutorProfile }) {
  return (
    <Card className="overflow-hidden transition duration-300 hover:shadow-xl sm:col-span-2 lg:col-span-3">
      <div className="grid sm:grid-cols-[240px_1fr] lg:grid-cols-[300px_1fr]">
        <TutorPhoto
          tutor={tutor}
          width={600}
          height={750}
          className="aspect-[4/5] h-full w-full text-5xl sm:aspect-auto sm:min-h-[320px]"
        />
        <CardContent className="py-6">
          <h2 className="text-2xl font-bold text-navy-900">{tutor.name}</h2>
          {tutor.role ? (
            <p className="mt-1 font-semibold text-gold-700">{tutor.role}</p>
          ) : null}
          {tutor.headline ? (
            <p className="mt-2 font-medium text-navy-900">{tutor.headline}</p>
          ) : null}
          <p className="mt-1 text-sm font-medium text-ink/60">
            {tutor.credentials}
          </p>
          <SubjectChips subjects={tutor.subjects} />
          <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink/80 sm:text-base">
            {tutor.bio.map((paragraph) => (
              <p key={paragraph.slice(0, 40)}>{paragraph}</p>
            ))}
          </div>
        </CardContent>
      </div>
    </Card>
  );
}

/**
 * Responsive instructor profile grid. Renders real profiles from
 * src/lib/tutors.ts; featured profiles lead as a large card.
 * Renders nothing while the list is empty.
 */
export function TutorGrid({ tutors }: { tutors: TutorProfile[] }) {
  if (tutors.length === 0) return null;

  return (
    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {tutors.map((tutor) =>
        tutor.featured ? (
          <FeaturedTutorCard key={tutor.name} tutor={tutor} />
        ) : (
          <Card
            key={tutor.name}
            className="transition duration-300 hover:-translate-y-1 hover:shadow-xl"
          >
            <CardContent>
              <TutorPhoto
                tutor={tutor}
                width={320}
                height={320}
                className="h-20 w-20 rounded-full text-xl ring-2 ring-gold-200"
              />
              <h2 className="mt-4 text-lg font-bold text-navy-900">
                {tutor.name}
              </h2>
              {tutor.role ? (
                <p className="mt-0.5 text-sm font-semibold text-gold-700">
                  {tutor.role}
                </p>
              ) : null}
              {tutor.headline ? (
                <p className="mt-1 text-sm font-medium text-navy-900">
                  {tutor.headline}
                </p>
              ) : null}
              <p className="mt-0.5 text-sm font-medium text-ink/60">
                {tutor.credentials}
              </p>
              <SubjectChips subjects={tutor.subjects} />
              <div className="mt-3 space-y-2 text-sm leading-relaxed text-ink/75">
                {tutor.bio.map((paragraph) => (
                  <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                ))}
              </div>
            </CardContent>
          </Card>
        ),
      )}
    </div>
  );
}
