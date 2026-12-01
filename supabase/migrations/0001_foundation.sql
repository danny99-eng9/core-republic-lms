-- CORE REPUBLIC Learning Platform
-- Migration 0001: Foundation — identity, roles, approvals, academic structure
-- Every table has Row Level Security enabled in the same migration that creates it.
-- Authorization model: middleware/proxy is optimistic only; these policies are the boundary.

-- ─── Extensions & shared helpers ────────────────────────────────────────────
create extension if not exists "pgcrypto";

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ─── Enums ──────────────────────────────────────────────────────────────────
create type public.user_role as enum ('learner', 'teacher', 'admin');
create type public.approval_status as enum ('pending', 'approved', 'rejected', 'suspended');
create type public.enrollment_status as enum ('active', 'completed', 'withdrawn');

-- ─── Identity ───────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  email text not null,
  phone text,
  learning_category text,
  learning_interests text,
  academic_background text,
  avatar_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  role public.user_role not null,
  granted_by uuid references public.profiles (id) on delete set null,
  granted_at timestamptz not null default now(),
  unique (user_id, role)
);
create index user_roles_user_id_idx on public.user_roles (user_id);

create table public.student_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  date_of_birth date,
  guardian_name text,
  guardian_contact text,
  guardian_consent boolean not null default false,
  school_level text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger student_profiles_set_updated_at
  before update on public.student_profiles
  for each row execute function public.set_updated_at();

create table public.teacher_profiles (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  bio text,
  specialisations text,
  qualifications text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger teacher_profiles_set_updated_at
  before update on public.teacher_profiles
  for each row execute function public.set_updated_at();

-- Approval is deliberately separate from Supabase email verification.
create table public.approval_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  status public.approval_status not null default 'pending',
  decided_by uuid references public.profiles (id) on delete set null,
  decided_at timestamptz,
  decision_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index approval_requests_user_id_idx on public.approval_requests (user_id);
create index approval_requests_status_idx on public.approval_requests (status);
create trigger approval_requests_set_updated_at
  before update on public.approval_requests
  for each row execute function public.set_updated_at();

-- ─── Academic structure ─────────────────────────────────────────────────────
create table public.programs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  category text,
  is_public boolean not null default true,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger programs_set_updated_at
  before update on public.programs
  for each row execute function public.set_updated_at();

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  program_id uuid references public.programs (id) on delete set null,
  title text not null,
  slug text not null unique,
  description text,
  level text,
  is_public boolean not null default true,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index courses_program_id_idx on public.courses (program_id);
create trigger courses_set_updated_at
  before update on public.courses
  for each row execute function public.set_updated_at();

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  created_at timestamptz not null default now()
);

create table public.academic_sessions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  starts_on date,
  ends_on date,
  is_current boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger academic_sessions_set_updated_at
  before update on public.academic_sessions
  for each row execute function public.set_updated_at();

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses (id) on delete cascade,
  academic_session_id uuid references public.academic_sessions (id) on delete set null,
  name text not null,
  capacity int,
  is_archived boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index classes_course_id_idx on public.classes (course_id);
create trigger classes_set_updated_at
  before update on public.classes
  for each row execute function public.set_updated_at();

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  status public.enrollment_status not null default 'active',
  enrolled_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (class_id, student_id)
);
create index enrollments_student_id_idx on public.enrollments (student_id);
create index enrollments_class_id_idx on public.enrollments (class_id);
create trigger enrollments_set_updated_at
  before update on public.enrollments
  for each row execute function public.set_updated_at();

create table public.class_teachers (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  unique (class_id, teacher_id)
);
create index class_teachers_teacher_id_idx on public.class_teachers (teacher_id);
create index class_teachers_class_id_idx on public.class_teachers (class_id);

-- ─── Platform settings & audit ──────────────────────────────────────────────
create table public.platform_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create trigger platform_settings_set_updated_at
  before update on public.platform_settings
  for each row execute function public.set_updated_at();

create table public.activity_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity_type text,
  entity_id uuid,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index activity_logs_actor_id_idx on public.activity_logs (actor_id);
create index activity_logs_created_at_idx on public.activity_logs (created_at desc);

-- ─── Authorization helper functions (security definer: bypass RLS safely) ───
create or replace function public.has_role(p_role public.user_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles
    where user_id = auth.uid() and role = p_role
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role('admin');
$$;

create or replace function public.is_class_teacher(p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.class_teachers
    where class_id = p_class_id and teacher_id = auth.uid()
  );
$$;

create or replace function public.is_enrolled(p_class_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.enrollments
    where class_id = p_class_id and student_id = auth.uid() and status = 'active'
  );
$$;

create or replace function public.is_approved(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.approval_requests
    where user_id = p_user_id and status = 'approved'
  );
$$;

-- ─── Sign-up provisioning ───────────────────────────────────────────────────
-- On registration: create the profile, default to the LEARNER role only, and
-- open a PENDING approval request. A user can never grant themselves a role:
-- user_roles writes are admin-only under RLS, and this trigger is the single
-- controlled exception (security definer, learner role only).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone, learning_category, learning_interests, academic_background)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    new.email,
    new.raw_user_meta_data ->> 'phone',
    new.raw_user_meta_data ->> 'learning_category',
    new.raw_user_meta_data ->> 'learning_interests',
    new.raw_user_meta_data ->> 'academic_background'
  );
  insert into public.user_roles (user_id, role) values (new.id, 'learner');
  insert into public.student_profiles (user_id) values (new.id);
  insert into public.approval_requests (user_id, status) values (new.id, 'pending');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ─── Row Level Security ─────────────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.student_profiles enable row level security;
alter table public.teacher_profiles enable row level security;
alter table public.approval_requests enable row level security;
alter table public.programs enable row level security;
alter table public.courses enable row level security;
alter table public.subjects enable row level security;
alter table public.academic_sessions enable row level security;
alter table public.classes enable row level security;
alter table public.enrollments enable row level security;
alter table public.class_teachers enable row level security;
alter table public.platform_settings enable row level security;
alter table public.activity_logs enable row level security;

-- profiles: own row, or admin. Teachers may view profiles of students in their classes.
create policy "profiles_select" on public.profiles
  for select using (
    id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.enrollments e
      join public.class_teachers ct on ct.class_id = e.class_id
      where e.student_id = profiles.id and ct.teacher_id = auth.uid()
    )
  );
create policy "profiles_update_own" on public.profiles
  for update using (id = auth.uid()) with check (id = auth.uid());
create policy "profiles_admin_update" on public.profiles
  for update using (public.is_admin()) with check (public.is_admin());

-- user_roles: visible to self and admin; writable by admin only.
create policy "user_roles_select" on public.user_roles
  for select using (user_id = auth.uid() or public.is_admin());
create policy "user_roles_admin_write" on public.user_roles
  for all using (public.is_admin()) with check (public.is_admin());

-- student_profiles: own, admin, or a teacher of one of the student's classes.
create policy "student_profiles_select" on public.student_profiles
  for select using (
    user_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.enrollments e
      join public.class_teachers ct on ct.class_id = e.class_id
      where e.student_id = student_profiles.user_id and ct.teacher_id = auth.uid()
    )
  );
create policy "student_profiles_update_own" on public.student_profiles
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "student_profiles_admin_write" on public.student_profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- teacher_profiles: own, admin; readable by authenticated users (public tutor listing
-- is served from curated public fields in the app layer, never raw private data).
create policy "teacher_profiles_select" on public.teacher_profiles
  for select using (user_id = auth.uid() or public.is_admin());
create policy "teacher_profiles_update_own" on public.teacher_profiles
  for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "teacher_profiles_admin_write" on public.teacher_profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- approval_requests: own status visible; decisions by admin only.
create policy "approval_requests_select" on public.approval_requests
  for select using (user_id = auth.uid() or public.is_admin());
create policy "approval_requests_admin_update" on public.approval_requests
  for update using (public.is_admin()) with check (public.is_admin());

-- Public catalogue: anyone may read public, non-archived programmes/courses.
create policy "programs_public_select" on public.programs
  for select using ((is_public and not is_archived) or auth.uid() is not null);
create policy "programs_admin_write" on public.programs
  for all using (public.is_admin()) with check (public.is_admin());

create policy "courses_public_select" on public.courses
  for select using ((is_public and not is_archived) or auth.uid() is not null);
create policy "courses_admin_write" on public.courses
  for all using (public.is_admin()) with check (public.is_admin());

create policy "subjects_select" on public.subjects
  for select using (true);
create policy "subjects_admin_write" on public.subjects
  for all using (public.is_admin()) with check (public.is_admin());

create policy "academic_sessions_select" on public.academic_sessions
  for select using (auth.uid() is not null);
create policy "academic_sessions_admin_write" on public.academic_sessions
  for all using (public.is_admin()) with check (public.is_admin());

-- classes: admin all; assigned teachers and enrolled students can read their own.
create policy "classes_select" on public.classes
  for select using (
    public.is_admin()
    or public.is_class_teacher(id)
    or public.is_enrolled(id)
  );
create policy "classes_admin_write" on public.classes
  for all using (public.is_admin()) with check (public.is_admin());

-- enrollments: student sees own; teacher sees their classes; admin manages.
create policy "enrollments_select" on public.enrollments
  for select using (
    student_id = auth.uid()
    or public.is_admin()
    or public.is_class_teacher(class_id)
  );
create policy "enrollments_admin_write" on public.enrollments
  for all using (public.is_admin()) with check (public.is_admin());

-- class_teachers: visible to the teacher, enrolled students and admin; admin writes.
create policy "class_teachers_select" on public.class_teachers
  for select using (
    teacher_id = auth.uid()
    or public.is_admin()
    or public.is_enrolled(class_id)
  );
create policy "class_teachers_admin_write" on public.class_teachers
  for all using (public.is_admin()) with check (public.is_admin());

-- platform_settings: authenticated read (non-secret configuration only — secrets
-- never live here); admin writes.
create policy "platform_settings_select" on public.platform_settings
  for select using (auth.uid() is not null);
create policy "platform_settings_admin_write" on public.platform_settings
  for all using (public.is_admin()) with check (public.is_admin());

-- activity_logs: append by the actor themselves; readable by admin only.
create policy "activity_logs_insert" on public.activity_logs
  for insert with check (actor_id = auth.uid());
create policy "activity_logs_admin_select" on public.activity_logs
  for select using (public.is_admin());

-- ─── Reference data: subjects from the official CORE REPUBLIC flyer ─────────
insert into public.subjects (name, slug) values
  ('Mathematics', 'mathematics'),
  ('English Language', 'english-language'),
  ('Literature', 'literature'),
  ('Physics', 'physics'),
  ('Chemistry', 'chemistry'),
  ('Biology', 'biology'),
  ('History', 'history'),
  ('Coding', 'coding'),
  ('Yoruba', 'yoruba'),
  ('Igbo', 'igbo'),
  ('Hausa', 'hausa')
on conflict (slug) do nothing;

-- Default platform settings (configurable by admin; nothing hardcoded in code).
insert into public.platform_settings (key, value) values
  ('grading_scale', '{"type":"percentage","pass_mark":50}'::jsonb),
  ('file_limits', '{"material_max_mb":25,"submission_max_mb":10,"allowed_submission_types":["pdf","doc","docx","txt","zip"]}'::jsonb),
  ('registration', '{"phone_required":true,"guardian_consent_for_minors":true}'::jsonb)
on conflict (key) do nothing;
