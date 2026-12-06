import type { Metadata } from "next";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { FormNotice } from "@/components/ui/form-notice";
import { createClient } from "@/lib/supabase/server";
import {
  assignTeacherAction,
  removeTeacherAction,
  enrolStudentAction,
  setEnrollmentStatusAction,
  removeEnrollmentAction,
} from "@/features/admin/learning-actions";
import { getMeetingUrl, getLiveSessions, getLessonsWithMaterials } from "@/features/learning/queries";
import { setMeetingLinkAction } from "@/features/learning/actions";

export const metadata: Metadata = { title: "Class Management" };
export const instant = false;

const selectClass =
  "mt-1 flex h-11 w-full rounded-lg border border-navy-100 bg-white px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500";

interface ClassDetail {
  id: string;
  name: string;
  capacity: number | null;
  is_archived: boolean;
  courses: { title: string } | null;
  academic_sessions: { name: string } | null;
}

interface TeacherRow {
  teacher_id: string;
  is_primary: boolean;
  profiles: { full_name: string; email: string } | null;
}

interface EnrollmentRow {
  id: string;
  status: "active" | "completed" | "withdrawn";
  created_at: string;
  profiles: { full_name: string; email: string } | null;
}

interface PersonOption {
  id: string;
  full_name: string;
  email: string;
}

export default async function AdminClassDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string; error?: string }>;
}) {
  const { id } = await params;
  const { notice, error } = await searchParams;
  const supabase = await createClient();

  const { data: classData } = await supabase
    .from("classes")
    .select("id, name, capacity, is_archived, courses(title), academic_sessions(name)")
    .eq("id", id)
    .maybeSingle();
  const klass = classData as unknown as ClassDetail | null;

  if (!klass) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-navy-900">Class not found</h1>
        <p className="text-sm text-ink/70">
          This class does not exist or has been removed.{" "}
          <Link href="/admin/classes" className="font-medium text-navy-800 underline">
            Back to classes
          </Link>
        </p>
      </div>
    );
  }

  const [teachersRes, enrollmentsRes, teacherRolesRes, learnerRolesRes] = await Promise.all([
    supabase
      .from("class_teachers")
      .select("teacher_id, is_primary, profiles(full_name, email)")
      .eq("class_id", id)
      .order("is_primary", { ascending: false }),
    supabase
      .from("enrollments")
      .select("id, student_id, status, created_at, profiles!enrollments_student_id_fkey(full_name, email)")
      .eq("class_id", id)
      .order("created_at", { ascending: true }),
    supabase.from("user_roles").select("user_id").eq("role", "teacher"),
    supabase.from("user_roles").select("user_id").eq("role", "learner"),
  ]);

  const assigned = (teachersRes.data ?? []) as unknown as TeacherRow[];
  const enrollments = (enrollmentsRes.data ?? []) as unknown as EnrollmentRow[];
  const assignedIds = new Set(assigned.map((t) => t.teacher_id));
  const enrolledIds = new Set(
    (enrollmentsRes.data ?? []).map(
      (e) => (e as unknown as { student_id: string }).student_id
    )
  );

  async function peopleFor(userIds: string[]): Promise<PersonOption[]> {
    if (userIds.length === 0) return [];
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .in("id", userIds)
      .order("full_name");
    return (data ?? []) as PersonOption[];
  }

  const allTeachers = await peopleFor((teacherRolesRes.data ?? []).map((r) => r.user_id));
  const availableTeachers = allTeachers.filter((t) => !assignedIds.has(t.id));

  // Learner candidates: hold the learner role, latest approval is "approved",
  // and are not already enrolled in this class.
  const learnerIds = (learnerRolesRes.data ?? []).map((r) => r.user_id);
  let availableLearners: PersonOption[] = [];
  if (learnerIds.length > 0) {
    const { data: approvals } = await supabase
      .from("approval_requests")
      .select("user_id, status, created_at")
      .in("user_id", learnerIds)
      .order("created_at", { ascending: false });
    const latest = new Map<string, string>();
    (approvals ?? []).forEach((a) => {
      if (!latest.has(a.user_id)) latest.set(a.user_id, a.status);
    });
    const approvedIds = learnerIds.filter(
      (uid) => latest.get(uid) === "approved" && !enrolledIds.has(uid)
    );
    availableLearners = await peopleFor(approvedIds);
  }

  const activeCount = enrollments.filter((e) => e.status === "active").length;

  const [meetingUrl, classLessons, classSessions] = await Promise.all([
    getMeetingUrl(supabase, id),
    getLessonsWithMaterials(supabase, id),
    getLiveSessions(supabase, id),
  ]);
  const upcomingSessions = classSessions.filter(
    // eslint-disable-next-line react-hooks/purity -- server component: request-time “now” is intended
    (s) => new Date(s.ends_at ?? s.starts_at).getTime() >= Date.now()
  );

  return (
    <div className="space-y-6">
      <div>
        <Link href="/admin/classes" className="text-sm font-medium text-navy-800 underline">
          ← All classes
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-navy-900">{klass.name}</h1>
        <p className="mt-1 text-sm text-ink/70">
          {klass.courses?.title ?? "Course removed"}
          {klass.academic_sessions?.name ? ` · ${klass.academic_sessions.name}` : ""}
          {klass.is_archived ? " · Archived" : ""} · {activeCount} active learner
          {activeCount === 1 ? "" : "s"}
          {klass.capacity != null ? ` of ${klass.capacity} places` : ""}
        </p>
      </div>

      <FormNotice notice={notice} error={error} />

      <Card>
        <CardHeader>
          <CardTitle>Live class &amp; content</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-ink/70">
            This class uses <strong>one standing Google Meet link</strong> for every live
            session. Teachers manage lessons, materials and the session schedule from
            their own dashboard; as admin you can also set the link here.
          </p>
          <form action={setMeetingLinkAction} className="flex flex-wrap items-end gap-3">
            <input type="hidden" name="classId" value={id} />
            <input type="hidden" name="back" value={`/admin/classes/${id}`} />
            <div className="min-w-56 flex-1">
              <Label htmlFor="meetingUrl">Standing Meet link</Label>
              <Input
                id="meetingUrl"
                name="meetingUrl"
                type="url"
                inputMode="url"
                defaultValue={meetingUrl ?? ""}
                placeholder="https://meet.google.com/xxx-xxxx-xxx"
                className="mt-1"
              />
            </div>
            <Button type="submit" variant="gold" size="sm">
              {meetingUrl ? "Update link" : "Save link"}
            </Button>
          </form>
          <p className="text-xs text-ink/60">
            {classLessons.length} lesson{classLessons.length === 1 ? "" : "s"} ·{" "}
            {upcomingSessions.length} upcoming live session{upcomingSessions.length === 1 ? "" : "s"} ·{" "}
            {meetingUrl ? "Meet link is set" : "No Meet link set yet"}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Teachers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {assigned.length === 0 ? (
            <p className="text-sm text-ink/70">No teachers assigned yet.</p>
          ) : (
            <ul className="divide-y divide-navy-50">
              {assigned.map((t) => (
                <li key={t.teacher_id} className="flex flex-wrap items-center gap-2 py-2.5">
                  <span className="font-medium text-navy-900">
                    {t.profiles?.full_name || "Unnamed teacher"}
                  </span>
                  {t.is_primary ? (
                    <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-xs font-semibold text-gold-700">
                      Lead teacher
                    </span>
                  ) : null}
                  <span className="text-xs text-ink/60">{t.profiles?.email}</span>
                  <form action={removeTeacherAction} className="ml-auto">
                    <input type="hidden" name="classId" value={id} />
                    <input type="hidden" name="teacherId" value={t.teacher_id} />
                    <Button type="submit" size="sm" variant="danger">
                      Remove
                    </Button>
                  </form>
                </li>
              ))}
            </ul>
          )}
          {availableTeachers.length > 0 ? (
            <form action={assignTeacherAction} className="flex flex-wrap items-end gap-3 border-t border-navy-50 pt-4">
              <input type="hidden" name="classId" value={id} />
              <div className="min-w-56 flex-1">
                <Label htmlFor="teacherId">Assign a teacher</Label>
                <select id="teacherId" name="teacherId" required defaultValue="" className={selectClass}>
                  <option value="" disabled>
                    Choose a teacher…
                  </option>
                  {availableTeachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.full_name || t.email} ({t.email})
                    </option>
                  ))}
                </select>
              </div>
              <label className="flex items-center gap-2 pb-2.5 text-sm text-ink">
                <input type="checkbox" name="isPrimary" className="h-4 w-4 rounded border-navy-200 accent-navy-900" />
                Lead teacher
              </label>
              <Button type="submit" variant="gold" size="sm">
                Assign
              </Button>
            </form>
          ) : (
            <p className="border-t border-navy-50 pt-4 text-sm text-ink/70">
              {allTeachers.length === 0
                ? "There are no teacher accounts yet. Give a registered user the teacher role on the Users page, then they can be assigned here."
                : "Every teacher account is already assigned to this class."}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Learners</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {enrollments.length === 0 ? (
            <p className="text-sm text-ink/70">No learners enrolled yet.</p>
          ) : (
            <ul className="divide-y divide-navy-50">
              {enrollments.map((e) => (
                <li key={e.id} className="flex flex-wrap items-center gap-2 py-2.5">
                  <span className="font-medium text-navy-900">
                    {e.profiles?.full_name || "Unnamed learner"}
                  </span>
                  <span
                    className={
                      e.status === "active"
                        ? "rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 capitalize"
                        : "rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold text-ink/60 capitalize"
                    }
                  >
                    {e.status}
                  </span>
                  <span className="text-xs text-ink/60">{e.profiles?.email}</span>
                  <span className="ml-auto flex flex-wrap gap-2">
                    {e.status !== "completed" ? (
                      <form action={setEnrollmentStatusAction}>
                        <input type="hidden" name="enrollmentId" value={e.id} />
                        <input type="hidden" name="classId" value={id} />
                        <input type="hidden" name="status" value="completed" />
                        <Button type="submit" size="sm" variant="outline">
                          Mark completed
                        </Button>
                      </form>
                    ) : null}
                    {e.status !== "withdrawn" ? (
                      <form action={setEnrollmentStatusAction}>
                        <input type="hidden" name="enrollmentId" value={e.id} />
                        <input type="hidden" name="classId" value={id} />
                        <input type="hidden" name="status" value="withdrawn" />
                        <Button type="submit" size="sm" variant="outline">
                          Withdraw
                        </Button>
                      </form>
                    ) : null}
                    {e.status !== "active" ? (
                      <form action={setEnrollmentStatusAction}>
                        <input type="hidden" name="enrollmentId" value={e.id} />
                        <input type="hidden" name="classId" value={id} />
                        <input type="hidden" name="status" value="active" />
                        <Button type="submit" size="sm" variant="outline">
                          Reactivate
                        </Button>
                      </form>
                    ) : null}
                    <form action={removeEnrollmentAction}>
                      <input type="hidden" name="enrollmentId" value={e.id} />
                      <input type="hidden" name="classId" value={id} />
                      <Button type="submit" size="sm" variant="danger">
                        Remove
                      </Button>
                    </form>
                  </span>
                </li>
              ))}
            </ul>
          )}
          {availableLearners.length > 0 ? (
            <form action={enrolStudentAction} className="flex flex-wrap items-end gap-3 border-t border-navy-50 pt-4">
              <input type="hidden" name="classId" value={id} />
              <div className="min-w-56 flex-1">
                <Label htmlFor="studentId">Enrol an approved learner</Label>
                <select id="studentId" name="studentId" required defaultValue="" className={selectClass}>
                  <option value="" disabled>
                    Choose a learner…
                  </option>
                  {availableLearners.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.full_name || s.email} ({s.email})
                    </option>
                  ))}
                </select>
              </div>
              <Button type="submit" variant="gold" size="sm">
                Enrol
              </Button>
            </form>
          ) : (
            <p className="border-t border-navy-50 pt-4 text-sm text-ink/70">
              No other approved learners are available to enrol. Learners appear
              here once their registration is approved and they are not already
              in this class.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
