import { createClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;

export interface NotificationView {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  read_at: string | null;
  created_at: string;
}

export interface AnnouncementView {
  id: string;
  audience: "platform" | "class";
  class_id: string | null;
  class_name: string | null;
  title: string;
  body: string;
  author_name: string;
  created_at: string;
}

/** Unread notification count for the dashboard bell. 0 pre-migration. */
export async function getUnreadCount(
  supabase: Client,
  userId: string
): Promise<number> {
  const { count, error } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", userId)
    .is("read_at", null);
  if (error) return 0;
  return count ?? 0;
}

export async function getNotifications(
  supabase: Client,
  userId: string
): Promise<NotificationView[]> {
  const { data, error } = await supabase
    .from("notifications")
    .select("id, type, title, body, link, read_at, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error || !data) return [];
  return data as NotificationView[];
}

const ANNOUNCEMENT_SELECT =
  "id, audience, class_id, title, body, created_at, profiles!announcements_author_id_fkey(full_name), classes(name)";

function toAnnouncement(row: Record<string, unknown>): AnnouncementView {
  const author = row.profiles as { full_name: string } | null;
  const klass = row.classes as { name: string } | null;
  return {
    id: row.id as string,
    audience: row.audience as "platform" | "class",
    class_id: (row.class_id as string | null) ?? null,
    class_name: klass?.name ?? null,
    title: row.title as string,
    body: row.body as string,
    author_name: author?.full_name || "CORE REPUBLIC",
    created_at: row.created_at as string,
  };
}

/** Announcements for one class (manager view). */
export async function getClassAnnouncements(
  supabase: Client,
  classId: string
): Promise<AnnouncementView[]> {
  const { data, error } = await supabase
    .from("announcements")
    .select(ANNOUNCEMENT_SELECT)
    .eq("class_id", classId)
    .order("created_at", { ascending: false })
    .limit(20);
  if (error || !data) return [];
  return (data as unknown as Record<string, unknown>[]).map(toAnnouncement);
}

/** What a learner sees in a class: class announcements + platform ones. */
export async function getStudentAnnouncements(
  supabase: Client,
  classId: string
): Promise<AnnouncementView[]> {
  const { data, error } = await supabase
    .from("announcements")
    .select(ANNOUNCEMENT_SELECT)
    .or(`class_id.eq.${classId},audience.eq.platform`)
    .order("created_at", { ascending: false })
    .limit(10);
  if (error || !data) return [];
  return (data as unknown as Record<string, unknown>[]).map(toAnnouncement);
}

/** Every announcement, for the admin announcements page. */
export async function getAllAnnouncements(
  supabase: Client
): Promise<AnnouncementView[]> {
  const { data, error } = await supabase
    .from("announcements")
    .select(ANNOUNCEMENT_SELECT)
    .order("created_at", { ascending: false })
    .limit(50);
  if (error || !data) return [];
  return (data as unknown as Record<string, unknown>[]).map(toAnnouncement);
}

export type AttendanceStatus = "present" | "late" | "absent";

/** Attendance marks for one live session, keyed by student id. */
export async function getSessionAttendance(
  supabase: Client,
  sessionId: string
): Promise<Map<string, AttendanceStatus>> {
  const { data, error } = await supabase
    .from("attendance")
    .select("student_id, status")
    .eq("live_session_id", sessionId);
  const map = new Map<string, AttendanceStatus>();
  if (error || !data) return map;
  for (const row of data)
    map.set(row.student_id as string, row.status as AttendanceStatus);
  return map;
}

export interface AttendanceSummary {
  marked: number;
  present: number;
  late: number;
  absent: number;
  /** Share of marked sessions attended (present + late), or null. */
  percent: number | null;
}

/** A learner's attendance across one class's live sessions. */
export async function getStudentAttendanceSummary(
  supabase: Client,
  classId: string,
  studentId: string
): Promise<AttendanceSummary> {
  const empty: AttendanceSummary = {
    marked: 0,
    present: 0,
    late: 0,
    absent: 0,
    percent: null,
  };
  const { data: sessions, error } = await supabase
    .from("live_sessions")
    .select("id")
    .eq("class_id", classId);
  if (error || !sessions || sessions.length === 0) return empty;

  const { data: rows } = await supabase
    .from("attendance")
    .select("status")
    .eq("student_id", studentId)
    .in(
      "live_session_id",
      sessions.map((s) => s.id as string)
    );
  if (!rows || rows.length === 0) return empty;

  const present = rows.filter((r) => r.status === "present").length;
  const late = rows.filter((r) => r.status === "late").length;
  const absent = rows.filter((r) => r.status === "absent").length;
  const marked = rows.length;
  return {
    marked,
    present,
    late,
    absent,
    percent: Math.round(((present + late) / marked) * 100),
  };
}
