"use server";

import { revalidatePath } from "next/cache";
import { safeInternalPath } from "@/lib/security";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireApproved } from "@/lib/auth/guards";
import { hasRole, type UserContext } from "@/lib/auth/session";
import { sendEmail } from "@/lib/email";

/**
 * Phase 5 — Communication.
 * Announcements (platform-wide by admins, per class by its teachers or an
 * admin), notification read-state, and live-session attendance.
 * Notifications themselves are written by database triggers; email via
 * Resend is layered on top and dormant until configured (see lib/email).
 */

type Client = Awaited<ReturnType<typeof createClient>>;

function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function back(formData: FormData): string {
  const value = str(formData, "back");
  return safeInternalPath(value);
}

function backTo(formData: FormData, key: "notice" | "error", message: string): never {
  redirect(`${back(formData)}?${key}=${encodeURIComponent(message)}`);
}

async function logActivity(
  supabase: Client,
  actorId: string,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown> = {}
): Promise<void> {
  await supabase.from("activity_logs").insert({
    actor_id: actorId,
    action,
    entity_type: entityType,
    entity_id: entityId,
    metadata,
  });
}

/** Admin, or a teacher assigned to this class. Throws otherwise. */
async function requireClassManager(classId: string): Promise<UserContext> {
  const ctx = await requireApproved();
  if (hasRole(ctx, "admin")) return ctx;
  const supabase = await createClient();
  const { data } = await supabase
    .from("class_teachers")
    .select("class_id")
    .eq("class_id", classId)
    .eq("teacher_id", ctx.userId)
    .maybeSingle();
  if (!data) throw new Error("You are not a teacher of this class.");
  return ctx;
}

// ─── Announcements ──────────────────────────────────────────────────────────

export async function postAnnouncementAction(formData: FormData): Promise<void> {
  const audience = str(formData, "audience") === "platform" ? "platform" : "class";
  const classId = str(formData, "classId");
  const title = str(formData, "title");
  const body = str(formData, "body");
  if (!title || !body)
    backTo(formData, "error", "An announcement needs a title and a message.");

  let ctx: UserContext;
  if (audience === "platform") {
    ctx = await requireApproved();
    if (!hasRole(ctx, "admin"))
      backTo(formData, "error", "Only an administrator can post platform-wide announcements.");
  } else {
    if (!classId) backTo(formData, "error", "Choose the class for this announcement.");
    ctx = await requireClassManager(classId);
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("announcements")
    .insert({
      author_id: ctx.userId,
      audience,
      class_id: audience === "class" ? classId : null,
      title,
      body,
    })
    .select("id")
    .single();
  if (error) backTo(formData, "error", `Could not post the announcement: ${error.message}`);
  await logActivity(supabase, ctx.userId, "announcement.posted", "announcement", data.id, {
    audience,
    title,
  });

  // Email layer (no-op until Resend is configured).
  if (audience === "platform") {
    const { data: approved } = await supabase
      .from("approval_requests")
      .select("user_id")
      .eq("status", "approved");
    const ids = [...new Set((approved ?? []).map((a) => a.user_id as string))].filter(
      (id) => id !== ctx.userId
    );
    if (ids.length > 0) {
      const { data: people } = await supabase
        .from("profiles")
        .select("email")
        .in("id", ids);
      await sendEmail({
        to: (people ?? []).map((p) => p.email as string),
        subject: `CORE REPUBLIC: ${title}`,
        text: `${body}\n\n— CORE REPUBLIC Learning Platform`,
      });
    }
  } else {
    const { data: enrolled } = await supabase
      .from("enrollments")
      .select("profiles!enrollments_student_id_fkey(email)")
      .eq("class_id", classId)
      .eq("status", "active");
    const emails = (
      (enrolled ?? []) as unknown as { profiles: { email: string } | null }[]
    )
      .map((e) => e.profiles?.email)
      .filter(Boolean) as string[];
    await sendEmail({
      to: emails,
      subject: `CORE REPUBLIC class announcement: ${title}`,
      text: `${body}\n\n— CORE REPUBLIC Learning Platform`,
    });
    revalidatePath(`/student/classes/${classId}`);
    revalidatePath(`/teacher/classes/${classId}`);
    revalidatePath(`/admin/classes/${classId}`);
  }
  revalidatePath("/admin/announcements");

  backTo(
    formData,
    "notice",
    audience === "platform"
      ? "Announcement posted to everyone."
      : "Announcement posted to the class."
  );
}

export async function deleteAnnouncementAction(formData: FormData): Promise<void> {
  const ctx = await requireApproved();
  const id = str(formData, "announcementId");
  const supabase = await createClient();
  const { error } = await supabase.from("announcements").delete().eq("id", id);
  if (error) backTo(formData, "error", `Could not delete: ${error.message}`);
  await logActivity(supabase, ctx.userId, "announcement.deleted", "announcement", id);
  revalidatePath("/admin/announcements");
  backTo(formData, "notice", "Announcement deleted.");
}

// ─── Notifications ──────────────────────────────────────────────────────────

export async function markAllNotificationsReadAction(
  formData: FormData
): Promise<void> {
  const ctx = await requireApproved();
  const supabase = await createClient();
  await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("user_id", ctx.userId)
    .is("read_at", null);
  revalidatePath(back(formData));
  redirect(back(formData));
}

/** Marks one notification read, then follows its link if it has one. */
export async function openNotificationAction(formData: FormData): Promise<void> {
  const ctx = await requireApproved();
  const id = str(formData, "notificationId");
  const supabase = await createClient();
  const { data } = await supabase
    .from("notifications")
    .update({ read_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_id", ctx.userId)
    .select("link")
    .maybeSingle();
  const link = (data?.link as string | null) ?? null;
  redirect(safeInternalPath(link, back(formData)));
}

// ─── Attendance ─────────────────────────────────────────────────────────────

/**
 * Saves attendance for one live session. The form carries one
 * status_<studentId> radio group per learner; unmarked learners are
 * left without a row.
 */
export async function saveAttendanceAction(formData: FormData): Promise<void> {
  const classId = str(formData, "classId");
  const sessionId = str(formData, "sessionId");
  const ctx = await requireClassManager(classId);

  const supabase = await createClient();
  const { data: session } = await supabase
    .from("live_sessions")
    .select("id, class_id, title")
    .eq("id", sessionId)
    .maybeSingle();
  if (!session || session.class_id !== classId)
    backTo(formData, "error", "That session does not belong to this class.");

  const { data: enrolled } = await supabase
    .from("enrollments")
    .select("student_id")
    .eq("class_id", classId)
    .eq("status", "active");

  const rows = (enrolled ?? [])
    .map((e) => {
      const status = str(formData, `status_${e.student_id}`);
      if (!["present", "late", "absent"].includes(status)) return null;
      return {
        live_session_id: sessionId,
        student_id: e.student_id as string,
        status,
        marked_by: ctx.userId,
      };
    })
    .filter(Boolean);

  if (rows.length === 0)
    backTo(formData, "error", "Mark at least one learner before saving.");

  const { error } = await supabase
    .from("attendance")
    .upsert(rows as Record<string, unknown>[], {
      onConflict: "live_session_id,student_id",
    });
  if (error) backTo(formData, "error", `Could not save attendance: ${error.message}`);
  await logActivity(supabase, ctx.userId, "attendance.saved", "live_session", sessionId, {
    marked: rows.length,
  });

  revalidatePath(`/student/classes/${classId}`);
  backTo(formData, "notice", `Attendance saved for ${rows.length} learner${rows.length === 1 ? "" : "s"}.`);
}
