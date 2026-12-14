-- ─── CORE REPUBLIC LMS — Migration 0004: Communication (Phase 5) ───────────
-- Announcements (platform-wide or per class), in-app notifications written
-- by database triggers (new assignment, grade saved, announcement posted,
-- registration awaiting approval, approval decision), and attendance for
-- live sessions. Safe to run once in the Supabase SQL Editor.

-- ─── Announcements ──────────────────────────────────────────────────────────
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles (id) on delete set null,
  audience text not null check (audience in ('platform', 'class')),
  class_id uuid references public.classes (id) on delete cascade,
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint announcements_audience_class check (
    (audience = 'class' and class_id is not null)
    or (audience = 'platform' and class_id is null)
  )
);
create index if not exists announcements_class_id_idx on public.announcements (class_id);
create index if not exists announcements_created_at_idx on public.announcements (created_at desc);
create trigger announcements_set_updated_at
  before update on public.announcements
  for each row execute function public.set_updated_at();

-- ─── Notifications ──────────────────────────────────────────────────────────
-- Written only by the security-definer triggers below; users can read,
-- mark read and delete their own. There is deliberately no insert policy.
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  link text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists notifications_user_id_idx
  on public.notifications (user_id, created_at desc);

-- ─── Attendance ─────────────────────────────────────────────────────────────
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  live_session_id uuid not null references public.live_sessions (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  status text not null check (status in ('present', 'late', 'absent')),
  marked_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (live_session_id, student_id)
);
create index if not exists attendance_session_idx on public.attendance (live_session_id);
create index if not exists attendance_student_idx on public.attendance (student_id);
create trigger attendance_set_updated_at
  before update on public.attendance
  for each row execute function public.set_updated_at();

-- ─── Helpers ────────────────────────────────────────────────────────────────
create or replace function public.session_class_id(p_session_id uuid)
returns uuid language sql stable security definer set search_path = public as $$
  select class_id from public.live_sessions where id = p_session_id
$$;

create or replace function public.is_session_teacher(p_session_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select public.is_class_teacher(public.session_class_id(p_session_id))
$$;

-- ─── RLS ────────────────────────────────────────────────────────────────────
alter table public.announcements enable row level security;
alter table public.notifications enable row level security;
alter table public.attendance enable row level security;

create policy "announcements_select" on public.announcements
  for select using (
    public.is_admin()
    or (audience = 'platform' and public.is_approved(auth.uid()))
    or (
      audience = 'class'
      and (public.is_class_teacher(class_id) or public.is_enrolled(class_id))
    )
  );
create policy "announcements_insert" on public.announcements
  for insert with check (
    author_id = auth.uid()
    and (
      (audience = 'platform' and public.is_admin())
      or (
        audience = 'class'
        and (public.is_admin() or public.is_class_teacher(class_id))
      )
    )
  );
create policy "announcements_update" on public.announcements
  for update using (author_id = auth.uid() or public.is_admin())
  with check (author_id = auth.uid() or public.is_admin());
create policy "announcements_delete" on public.announcements
  for delete using (author_id = auth.uid() or public.is_admin());

create policy "notifications_select" on public.notifications
  for select using (user_id = auth.uid());
create policy "notifications_update" on public.notifications
  for update using (user_id = auth.uid())
  with check (user_id = auth.uid());
create policy "notifications_delete" on public.notifications
  for delete using (user_id = auth.uid());

create policy "attendance_select" on public.attendance
  for select using (
    student_id = auth.uid()
    or public.is_admin()
    or public.is_session_teacher(live_session_id)
  );
create policy "attendance_write" on public.attendance
  for all using (
    public.is_admin() or public.is_session_teacher(live_session_id)
  ) with check (
    public.is_admin() or public.is_session_teacher(live_session_id)
  );

-- ─── Notification writer (triggers only) ────────────────────────────────────
create or replace function public.notify_user(
  p_user_id uuid,
  p_type text,
  p_title text,
  p_body text,
  p_link text
) returns void
language sql
security definer
set search_path = public
as $$
  insert into public.notifications (user_id, type, title, body, link)
  values (p_user_id, p_type, p_title, p_body, p_link)
$$;
revoke execute on function public.notify_user(uuid, text, text, text, text)
  from public, anon, authenticated;

-- New assignment published → every actively enrolled learner in the class.
create or replace function public.notify_assignment_published()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  if new.is_published and (tg_op = 'INSERT' or not old.is_published) then
    for r in
      select student_id from public.enrollments
      where class_id = new.class_id and status = 'active'
    loop
      perform public.notify_user(
        r.student_id,
        'assignment_published',
        'New assignment',
        new.title,
        '/student/classes/' || new.class_id
      );
    end loop;
  end if;
  return new;
end;
$$;
create trigger assignments_notify_published
  after insert or update of is_published on public.assignments
  for each row execute function public.notify_assignment_published();

-- Grade saved or updated → the learner.
create or replace function public.notify_grade_saved()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_student uuid;
  v_title text;
  v_class uuid;
  v_max numeric;
begin
  select s.student_id, a.title, a.class_id, a.max_marks
    into v_student, v_title, v_class, v_max
  from public.submissions s
  join public.assignments a on a.id = s.assignment_id
  where s.id = new.submission_id;
  if v_student is not null then
    perform public.notify_user(
      v_student,
      'grade_saved',
      'Assignment graded',
      v_title || ': ' || new.marks_obtained || ' / ' || v_max,
      '/student/classes/' || v_class
    );
  end if;
  return new;
end;
$$;
create trigger grades_notify_student
  after insert or update on public.grades
  for each row execute function public.notify_grade_saved();

-- Announcement posted → its audience (class: enrolled learners;
-- platform: every approved user except the author).
create or replace function public.notify_announcement_posted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
begin
  if new.audience = 'class' then
    for r in
      select student_id as user_id from public.enrollments
      where class_id = new.class_id and status = 'active'
        and student_id is distinct from new.author_id
    loop
      perform public.notify_user(
        r.user_id,
        'announcement',
        new.title,
        left(new.body, 140),
        '/student/classes/' || new.class_id
      );
    end loop;
  else
    for r in
      select distinct ar.user_id
      from public.approval_requests ar
      where ar.status = 'approved'
        and ar.user_id is distinct from new.author_id
    loop
      perform public.notify_user(
        r.user_id,
        'announcement',
        new.title,
        left(new.body, 140),
        null
      );
    end loop;
  end if;
  return new;
end;
$$;
create trigger announcements_notify_audience
  after insert on public.announcements
  for each row execute function public.notify_announcement_posted();

-- New registration awaiting approval → every administrator.
create or replace function public.notify_registration_pending()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  r record;
  v_name text;
  v_email text;
begin
  if new.status = 'pending' then
    select full_name, email into v_name, v_email
    from public.profiles where id = new.user_id;
    for r in
      select user_id from public.user_roles where role = 'admin'
    loop
      perform public.notify_user(
        r.user_id,
        'registration_pending',
        'New registration to approve',
        coalesce(nullif(v_name, ''), v_email, 'A new learner'),
        '/admin/approvals'
      );
    end loop;
  end if;
  return new;
end;
$$;
create trigger approval_requests_notify_admins
  after insert on public.approval_requests
  for each row execute function public.notify_registration_pending();

-- Approval decision → the user.
create or replace function public.notify_approval_decision()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status is distinct from old.status
     and new.status in ('approved', 'rejected', 'suspended') then
    perform public.notify_user(
      new.user_id,
      'approval_decision',
      case new.status
        when 'approved' then 'Your account is approved'
        when 'rejected' then 'Registration decision'
        else 'Account suspended'
      end,
      case new.status
        when 'approved' then 'Welcome to CORE REPUBLIC — your learning dashboard is open.'
        when 'rejected' then 'Your registration was not approved. Please contact CORE REPUBLIC.'
        else 'Your account has been suspended. Please contact CORE REPUBLIC.'
      end,
      case when new.status = 'approved' then '/student' else '/pending-approval' end
    );
  end if;
  return new;
end;
$$;
create trigger approval_requests_notify_decision
  after update of status on public.approval_requests
  for each row execute function public.notify_approval_decision();
