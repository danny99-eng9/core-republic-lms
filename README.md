# CORE REPUBLIC — Learning Platform

A production Learning Management System for **CORE REPUBLIC**, an educational
consulting and capacity development organisation. Public website, registration
with an approval workflow, and role-based dashboards for administrators,
teachers and learners: programmes, courses, classes, live sessions (standing
Google Meet link per class), lessons and materials, assignments, submissions,
grading, announcements, notifications, attendance and reporting.

**Live:** https://core-republic-lms.vercel.app

## Stack

- **Next.js** (App Router) + TypeScript (strict) + Tailwind CSS
- **Supabase** — PostgreSQL, Auth, private Storage buckets, Row Level Security
- **GitHub** — version control (`main` = production)
- **Vercel** — hosting; every push to `main` deploys automatically

## How it is secured

- Authorization is enforced in three layers: route guards, server-side role
  checks in every action, and **Row Level Security on all 23 tables** — the
  database is the real boundary.
- Public registrations always start as **learner + pending approval**. Roles
  are granted only by an administrator. The first administrator is
  provisioned out-of-band (see the provisioning guide); there is no
  "first user becomes admin" path.
- Lesson materials and assignment submissions live in **private storage
  buckets**, served through short-lived signed URLs after an authorization
  check. Grades are stored separately from submissions so learners can never
  alter them.
- Notifications are written by database triggers only; there is no client
  insert path.
- Security headers (CSP, frame denial, nosniff, referrer and permissions
  policies, HSTS) are set in `next.config.ts`.

## Database migrations

Run in order in the Supabase SQL Editor. Application code degrades to empty
states until its migration has run, so deploys never break ahead of the
database.

| Migration | Phase | Contents |
|---|---|---|
| `0001_foundation.sql` | 1 | Profiles, roles, approvals, programmes/courses/classes, enrolments, RLS helpers |
| `0002_learning_delivery.sql` | 3 | Lessons, materials, live sessions, progress, private `materials` bucket |
| `0003_assessment.sql` | 4 | Assignments, submissions, grades, private `submissions` bucket |
| `0004_communication.sql` | 5 | Announcements, notifications (+ triggers), attendance |

## Build phases

1. **Foundation** — public website, auth, registration + approval, RBAC ✅
2. **Core learning** — programmes, courses, classes, enrolment, teachers ✅
3. **Learning delivery** — lessons, materials, live sessions, progress ✅
4. **Assessment** — assignments, submissions, grading, feedback ✅
5. **Communication** — notifications, announcements, attendance, reporting ✅
   (email layer built; dormant until Resend is configured — see below)
6. **Hardening & release** — security audit, tests, accessibility,
   documentation ✅

## Local development

```bash
npm install
cp .env.example .env.local   # fill in the Supabase URL + publishable key
npm run dev
```

Environment variables are documented in `.env.example`. Only `NEXT_PUBLIC_*`
values reach the browser. The Supabase service-role key is never deployed in
the web app.

## Testing

```bash
npm test        # Vitest unit tests (tests/unit)
npm run smoke   # live smoke test against production
```

The smoke test (`scripts/smoke-test.mjs`) verifies public pages, dashboard
login guards, security headers, and that private tables and storage buckets
stay invisible to the public API key. Point it elsewhere with
`SITE_URL=http://localhost:3000 npm run smoke`.

## Email (Resend) — optional, currently dormant

Grade alerts, approval decisions and announcements can also send email via
[Resend](https://resend.com) (free plan: 3,000 emails/month, 100/day). To
enable: verify a domain you own in Resend, then set `RESEND_API_KEY` and
`EMAIL_FROM` (e.g. `CORE REPUBLIC <no-reply@yourdomain>`) in Vercel. Until
then every send is a silent no-op and in-app notifications carry the load.
Scheduled reminders (morning class/assignment-due emails) are the planned
next step once email is live.

## Brand

Navy `#071D40`, gold `#D7A12B`, white `#FFFFFF`, light grey `#F2F4F7`, dark
text `#172033`. The supplied CORE REPUBLIC logo is used unmodified
(`public/brand/`). Contact: 08104340258.
