import type { Metadata } from "next";
import Link from "next/link";
import { PageHero, Section } from "@/components/layout/page-hero";
import { CONTACT_PHONE_INTL, CONTACT_PHONE_TEL } from "@/lib/brand";
import { whatsappLink } from "@/lib/contact-config";

export const metadata: Metadata = {
  title: "Privacy & Data Protection",
  description:
    "How CORE REPUBLIC collects, uses and protects your data on our learning platform: what we collect, why, how it is secured, children's data, your rights, and how to contact us about privacy.",
};

const SECTIONS: { heading: string; body: string[] }[] = [
  {
    heading: "What we collect",
    body: [
      "When you register, we collect your name, email address, phone number, learning category and any background information you choose to share with us. When you learn with us, the platform also records your enrolments, class timetable, lesson progress, assignment submissions, grades and feedback, and attendance.",
      "We only collect what we need to run your classes and support your learning. We do not ask for payment card details on this website.",
    ],
  },
  {
    heading: "Why we collect it",
    body: [
      "We use your information to create and secure your account, place you in the right class and level (including through our free assessment and diagnostic test), deliver lessons, mark work, track progress, and contact you about your classes. We do not sell your personal data, and we do not use it for advertising.",
    ],
  },
  {
    heading: "How your data is protected",
    body: [
      "Your connection to this site is encrypted (HTTPS). Passwords are stored only in hashed form by our authentication provider — we cannot see your password. Access to learner records is controlled by role: learners see only their own classes and work, tutors see only their own classes, and every new registration is reviewed and approved by the CORE REPUBLIC team before the dashboard opens. Tutor accounts are created and verified by our administration team; tutors cannot sign themselves up to teach.",
      "Files you upload (such as assignment submissions and lesson materials) are kept in private storage and shared only through temporary, expiring links to the people who need them. No system can promise to be impossible to attack, but we apply these protections as standard and review them as the platform grows.",
    ],
  },
  {
    heading: "Children's data",
    body: [
      "Children learn on CORE REPUBLIC through accounts managed by a parent or guardian. We collect only the information needed to teach the child and report progress to the parent or guardian, and we never sell children's data or use it for advertising. If you are a parent or guardian and want to see, correct or delete your child's information, contact us using the details below.",
    ],
  },
  {
    heading: "Cookies",
    body: [
      "We use only the cookies needed to keep you signed in securely and remember your session. We do not use advertising or cross-site tracking cookies, and we do not run third-party analytics trackers on this site.",
    ],
  },
  {
    heading: "Who processes data for us",
    body: [
      "We use a small number of established service providers to run the platform: Supabase (database, authentication and private file storage) and Vercel (website hosting). They process data only to provide those services to us. Live classes run through the meeting link your tutor provides (for example Google Meet), which is subject to that provider's own privacy terms.",
    ],
  },
  {
    heading: "How long we keep it",
    body: [
      "We keep account and learning records while you are learning with us and for a reasonable period afterwards, so progress history is available if you return. You can ask us to delete your account and personal data at any time (see Your rights below); we will confirm what has been removed and explain if anything must be retained for legal or safeguarding reasons.",
    ],
  },
  {
    heading: "Your rights",
    body: [
      "You can ask us to show you the personal data we hold about you, correct anything that is wrong, or delete your account and data. To make a request, call or WhatsApp us — we will verify it is really you before acting, to protect your account.",
    ],
  },
  {
    heading: "Changes to this page",
    body: [
      "If how we handle data changes, we will update this page and note the change here. Please check back from time to time.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PageHero
        title="Privacy & data protection"
        intro="Your data is protected. This page explains, in plain language, what we collect, why, and how we keep it safe."
      />
      <Section>
        <div className="mx-auto max-w-3xl space-y-10">
          {SECTIONS.map((section) => (
            <div key={section.heading}>
              <h2 className="text-xl font-bold text-navy-900">
                {section.heading}
              </h2>
              {section.body.map((paragraph) => (
                <p
                  key={paragraph.slice(0, 32)}
                  className="mt-3 text-sm leading-relaxed text-ink/75"
                >
                  {paragraph}
                </p>
              ))}
            </div>
          ))}

          <div className="rounded-2xl border border-gold-300 bg-gold-50 p-6">
            <h2 className="text-lg font-bold text-navy-900">
              Questions about your privacy?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink/75">
              Call or WhatsApp us on{" "}
              <a
                href={`tel:${CONTACT_PHONE_TEL}`}
                className="font-semibold text-navy-800 underline"
              >
                {CONTACT_PHONE_INTL}
              </a>
              , or message us on{" "}
              <a
                href={whatsappLink(
                  "Hello CORE REPUBLIC, I have a question about privacy and my data."
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-navy-800 underline"
              >
                WhatsApp
              </a>
              . You can also read our{" "}
              <Link href="/faq" className="font-semibold text-navy-800 underline">
                frequently asked questions
              </Link>
              .
            </p>
          </div>
        </div>
      </Section>
    </>
  );
}
