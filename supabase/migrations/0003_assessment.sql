-- ─── CORE REPUBLIC LMS — Migration 0003: Assessment (Phase 4) ──────────────
-- Assignments set by the class teacher/admin, student submissions (typed
-- answer and/or an uploaded file), and grading with feedback.
-- Safe to run once in the Supabase SQL Editor.

-- ─── Assignments ────────────────────────────────────────────────────────────
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  title text not null,
  instructions text,
  due_at timestamptz,
  max_marks numeric not null default 100 check (max_marks > 0),
  allow_resubmission boolean not null default true,
  is_published boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists assignments_class_id_idx on public.assignments (class_id);
create trigger assignments_set_updated_at
  before update on public.assignments
  for each row execute function public.set_updated_at();

-- ─── Submissions (one per student per assignment) ───────────────────────────
-- A submission is a typed answer, an uploaded file, or both. "Late" and
-- "graded" are derived (submitted_at vs due_at; presence of a grade row),
-- so they can never disagree with the underlying facts.
create table if not exists public.submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  body_text text,
  storage_path text,
  file_name text,
  mime_type text,
  size_bytes bigint,
  submitted_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (assignment_id, student_id),
  constraint submissions_payload_present check (
    body_text is not null or storage_path is not null
  )
);
create index if not exists submissions_assignment_id_idx on public.submissions (assignment_id);
create index if not exists submissions_student_id_idx on public.submissions (student_id);
create trigger submissions_set_updated_at
  before update on public.submissions
  for each row execute function public.set_updated_at();

-- ─── Grades (kept apart from submissions so students can never write them) ──
create table if not exists public.grades (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null unique references public.submissions (id) on delete cascade,
  marks_obtained numeric not null check (marks_obtained >= 0),
  feedback text,
  graded_by uuid references public.profiles (id) on delete set null,
  graded_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger grades_set_updated_at
  before update on public.grades
  for each row execute function public.set_updated_at();

-- ─── Helpers for assignment-level access ────────────────────────────────────
create or replace function public.assignment_class_id(p_assignment_id uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select class_id from public.assignments where id = p_assignment_id
$$;

create or replace function public.is_assignment_teacher(p_assignment_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_class_teacher(public.assignment_class_id(p_assignment_id))
$$;

create or replace function public.is_assignment_student(p_assignment_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_enrolled(public.assignment_class_id(p_assignment_id))
$$;

create or replace function public.submission_assignment_id(p_submission_id uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select assignment_id from public.submissions where id = p_submission_id
$$;

create or replace function public.submission_student_id(p_submission_id uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select student_id from public.submissions where id = p_submission_id
$$;

-- ─── RLS ────────────────────────────────────────────────────────────────────
alter table public.assignments enable row level security;
alter table public.submissions enable row level security;
alter table public.grades enable row level security;

-- Students see only published assignments of classes they are enrolled in.
create policy "assignments_select" on public.assignments
  for select using (
    public.is_admin()
    or public.is_class_teacher(class_id)
    or (public.is_enrolled(class_id) and is_published)
  );
create policy "assignments_write" on public.assignments
  for all using (
    public.is_admin() or public.is_class_teacher(class_id)
  ) with check (
    public.is_admin() or public.is_class_teacher(class_id)
  );

-- Students manage only their own submission; the class teacher and admins
-- can read every submission in the class.
create policy "submissions_select" on public.submissions
  for select using (
    student_id = auth.uid()
    or public.is_admin()
    or public.is_assignment_teacher(assignment_id)
  );
create policy "submissions_insert" on public.submissions
  for insert with check (
    student_id = auth.uid() and public.is_assignment_student(assignment_id)
  );
create policy "submissions_update" on public.submissions
  for update using (student_id = auth.uid())
  with check (
    student_id = auth.uid() and public.is_assignment_student(assignment_id)
  );
create policy "submissions_delete" on public.submissions
  for delete using (
    public.is_admin() or public.is_assignment_teacher(assignment_id)
  );

-- Grades: readable by the student they belong to, the class teacher and
-- admins; writable only by the class teacher and admins.
create policy "grades_select" on public.grades
  for select using (
    public.submission_student_id(submission_id) = auth.uid()
    or public.is_admin()
    or public.is_assignment_teacher(public.submission_assignment_id(submission_id))
  );
create policy "grades_write" on public.grades
  for all using (
    public.is_admin()
    or public.is_assignment_teacher(public.submission_assignment_id(submission_id))
  ) with check (
    public.is_admin()
    or public.is_assignment_teacher(public.submission_assignment_id(submission_id))
  );

-- ─── File storage: private "submissions" bucket ─────────────────────────────
-- Object paths are {class_id}/{assignment_id}/{student_id}/{file name}, so
-- access rules can read the class and the owning student from the path.
insert into storage.buckets (id, name, public)
values ('submissions', 'submissions', false)
on conflict (id) do nothing;

create policy "submissions_files_select" on storage.objects
  for select using (
    bucket_id = 'submissions'
    and (
      public.is_admin()
      or public.is_class_teacher(((storage.foldername(name))[1])::uuid)
      or (storage.foldername(name))[3] = auth.uid()::text
    )
  );
create policy "submissions_files_insert" on storage.objects
  for insert with check (
    bucket_id = 'submissions'
    and (storage.foldername(name))[3] = auth.uid()::text
    and public.is_enrolled(((storage.foldername(name))[1])::uuid)
  );
create policy "submissions_files_delete" on storage.objects
  for delete using (
    bucket_id = 'submissions'
    and (
      public.is_admin()
      or public.is_class_teacher(((storage.foldername(name))[1])::uuid)
      or (storage.foldername(name))[3] = auth.uid()::text
    )
  );
