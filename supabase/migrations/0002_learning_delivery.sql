-- ─── CORE REPUBLIC LMS — Migration 0002: Learning delivery (Phase 3) ───────
-- Lessons, materials (files + links), live sessions with ONE standing
-- Google Meet link per class, and per-student lesson progress.
-- Safe to run once in the Supabase SQL Editor.

-- ─── Standing meeting link per class ────────────────────────────────────────
alter table public.classes
  add column if not exists meeting_url text;

-- ─── Lessons ────────────────────────────────────────────────────────────────
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  title text not null,
  description text,
  position int not null default 0,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists lessons_class_id_idx on public.lessons (class_id);
create trigger lessons_set_updated_at
  before update on public.lessons
  for each row execute function public.set_updated_at();

-- ─── Materials ──────────────────────────────────────────────────────────────
create table if not exists public.materials (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  title text not null,
  kind text not null check (kind in ('file', 'link')),
  url text,
  storage_path text,
  file_name text,
  mime_type text,
  size_bytes bigint,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint materials_payload_present check (
    (kind = 'file' and storage_path is not null)
    or (kind = 'link' and url is not null)
  )
);
create index if not exists materials_lesson_id_idx on public.materials (lesson_id);
create trigger materials_set_updated_at
  before update on public.materials
  for each row execute function public.set_updated_at();

-- ─── Live sessions (scheduled against the class's standing link) ───────────
create table if not exists public.live_sessions (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  title text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,
  notes text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists live_sessions_class_id_idx on public.live_sessions (class_id);
create trigger live_sessions_set_updated_at
  before update on public.live_sessions
  for each row execute function public.set_updated_at();

-- ─── Lesson progress ────────────────────────────────────────────────────────
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (lesson_id, student_id)
);
create index if not exists lesson_progress_student_idx on public.lesson_progress (student_id);
create index if not exists lesson_progress_lesson_idx on public.lesson_progress (lesson_id);

-- ─── Helpers for lesson-level access ────────────────────────────────────────
create or replace function public.lesson_class_id(p_lesson_id uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select class_id from public.lessons where id = p_lesson_id
$$;

create or replace function public.is_lesson_teacher(p_lesson_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_class_teacher(public.lesson_class_id(p_lesson_id))
$$;

create or replace function public.is_lesson_student(p_lesson_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_enrolled(public.lesson_class_id(p_lesson_id))
$$;

-- ─── RLS ────────────────────────────────────────────────────────────────────
alter table public.lessons enable row level security;
alter table public.materials enable row level security;
alter table public.live_sessions enable row level security;
alter table public.lesson_progress enable row level security;

create policy "lessons_select" on public.lessons
  for select using (
    public.is_admin()
    or public.is_class_teacher(class_id)
    or public.is_enrolled(class_id)
  );
create policy "lessons_write" on public.lessons
  for all using (
    public.is_admin() or public.is_class_teacher(class_id)
  ) with check (
    public.is_admin() or public.is_class_teacher(class_id)
  );

create policy "materials_select" on public.materials
  for select using (
    public.is_admin()
    or public.is_lesson_teacher(lesson_id)
    or public.is_lesson_student(lesson_id)
  );
create policy "materials_write" on public.materials
  for all using (
    public.is_admin() or public.is_lesson_teacher(lesson_id)
  ) with check (
    public.is_admin() or public.is_lesson_teacher(lesson_id)
  );

create policy "live_sessions_select" on public.live_sessions
  for select using (
    public.is_admin()
    or public.is_class_teacher(class_id)
    or public.is_enrolled(class_id)
  );
create policy "live_sessions_write" on public.live_sessions
  for all using (
    public.is_admin() or public.is_class_teacher(class_id)
  ) with check (
    public.is_admin() or public.is_class_teacher(class_id)
  );

-- Progress: students manage their own rows (and must be enrolled in the
-- lesson's class); teachers of the class and admins can read them.
create policy "lesson_progress_select" on public.lesson_progress
  for select using (
    student_id = auth.uid()
    or public.is_admin()
    or public.is_lesson_teacher(lesson_id)
  );
create policy "lesson_progress_insert" on public.lesson_progress
  for insert with check (
    student_id = auth.uid() and public.is_lesson_student(lesson_id)
  );
create policy "lesson_progress_delete" on public.lesson_progress
  for delete using (student_id = auth.uid());

-- ─── File storage: private "materials" bucket ───────────────────────────────
-- Object paths are {class_id}/{lesson_id}/{file name}, so access rules can
-- read the class id straight from the path.
insert into storage.buckets (id, name, public)
values ('materials', 'materials', false)
on conflict (id) do nothing;

create policy "materials_files_select" on storage.objects
  for select using (
    bucket_id = 'materials'
    and (
      public.is_admin()
      or public.is_class_teacher(((storage.foldername(name))[1])::uuid)
      or public.is_enrolled(((storage.foldername(name))[1])::uuid)
    )
  );
create policy "materials_files_insert" on storage.objects
  for insert with check (
    bucket_id = 'materials'
    and (
      public.is_admin()
      or public.is_class_teacher(((storage.foldername(name))[1])::uuid)
    )
  );
create policy "materials_files_delete" on storage.objects
  for delete using (
    bucket_id = 'materials'
    and (
      public.is_admin()
      or public.is_class_teacher(((storage.foldername(name))[1])::uuid)
    )
  );
