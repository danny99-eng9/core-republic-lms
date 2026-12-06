"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireApproved, requireUser } from "@/lib/auth/guards";
import { hasRole, type UserContext } from "@/lib/auth/session";

/**
 * Phase 3 — Learning delivery.
 * Lessons, materials (uploaded files + links), live sessions and the ONE
 * standing Google Meet link per class (the simple model the owner chose:
 * no per-session links, no Google account integration).
 * Content is managed by the class's teachers or an administrator; RLS
 * enforces the same rules at the database level.
 */

type Client = Awaited<ReturnType<typeof createClient>>;

function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function back(formData: FormData): string {
  const value = str(formData, "back");
  return value.startsWith("/") ? value : "/";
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

async function classIdForLesson(supabase: Client, lessonId: string): Promise<string> {
  const { data } = await supabase
    .from("lessons")
    .select("class_id")
    .eq("id", lessonId)
    .single();
  if (!data) throw new Error("Lesson not found.");
  return data.class_id as string;
}

function revalidateClassPaths(classId: string): void {
  revalidatePath(`/teacher/classes/${classId}`);
  revalidatePath(`/admin/classes/${classId}`);
  revalidatePath(`/student/classes/${classId}`);
  revalidatePath("/student/courses");
  revalidatePath("/teacher/classes");
}

// ─── Standing meeting link ──────────────────────────────────────────────────

export async function setMeetingLinkAction(formData: FormData): Promise<void> {
  const classId = str(formData, "classId");
  const url = str(formData, "meetingUrl");
  const ctx = await requireClassManager(classId);

  if (url && !/^https:\/\//i.test(url))
    backTo(formData, "error", "The meeting link must start with https:// — copy the full Google Meet link.");
  if (url && url.length > 500)
    backTo(formData, "error", "That link looks too long. Copy the Google Meet link exactly.");

  const supabase = await createClient();
  const { error } = await supabase
    .from("classes")
    .update({ meeting_url: url || null })
    .eq("id", classId);
  if (error) backTo(formData, "error", `Could not save the link: ${error.message}`);
  await logActivity(supabase, ctx.userId, url ? "class.meeting_link_set" : "class.meeting_link_cleared", "class", classId);

  revalidateClassPaths(classId);
  backTo(formData, "notice", url ? "Class meeting link saved. Every live session in this class will use it." : "Meeting link removed.");
}

// ─── Lessons ────────────────────────────────────────────────────────────────

export async function saveLessonAction(formData: FormData): Promise<void> {
  const classId = str(formData, "classId");
  const lessonId = str(formData, "lessonId");
  const title = str(formData, "title");
  if (!title) backTo(formData, "error", "A lesson needs a title.");
  const ctx = await requireClassManager(classId);

  const supabase = await createClient();
  const values = { title, description: str(formData, "description") || null };

  if (lessonId) {
    const { error } = await supabase.from("lessons").update(values).eq("id", lessonId);
    if (error) backTo(formData, "error", `Could not save: ${error.message}`);
    await logActivity(supabase, ctx.userId, "lesson.updated", "lesson", lessonId, { class_id: classId });
  } else {
    const { data: last } = await supabase
      .from("lessons")
      .select("position")
      .eq("class_id", classId)
      .order("position", { ascending: false })
      .limit(1)
      .maybeSingle();
    const { data, error } = await supabase
      .from("lessons")
      .insert({ ...values, class_id: classId, position: (last?.position ?? 0) + 1, created_by: ctx.userId })
      .select("id")
      .single();
    if (error) backTo(formData, "error", `Could not add the lesson: ${error.message}`);
    await logActivity(supabase, ctx.userId, "lesson.created", "lesson", data.id, { class_id: classId, title });
  }

  revalidateClassPaths(classId);
  backTo(formData, "notice", `Lesson “${title}” saved.`);
}

export async function deleteLessonAction(formData: FormData): Promise<void> {
  const classId = str(formData, "classId");
  const lessonId = str(formData, "lessonId");
  const ctx = await requireClassManager(classId);

  const supabase = await createClient();
  // Remove stored files for this lesson's materials first (rows cascade).
  const { data: files } = await supabase
    .from("materials")
    .select("storage_path")
    .eq("lesson_id", lessonId)
    .eq("kind", "file");
  const paths = (files ?? []).map((f) => f.storage_path).filter(Boolean) as string[];
  if (paths.length > 0) await supabase.storage.from("materials").remove(paths);

  const { error } = await supabase.from("lessons").delete().eq("id", lessonId);
  if (error) throw new Error(error.message);
  await logActivity(supabase, ctx.userId, "lesson.deleted", "lesson", lessonId, { class_id: classId });

  revalidateClassPaths(classId);
}

export async function moveLessonAction(formData: FormData): Promise<void> {
  const classId = str(formData, "classId");
  const lessonId = str(formData, "lessonId");
  const direction = str(formData, "direction");
  await requireClassManager(classId);

  const supabase = await createClient();
  const { data } = await supabase
    .from("lessons")
    .select("id, position")
    .eq("class_id", classId)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });
  const rows = data ?? [];
  const index = rows.findIndex((r) => r.id === lessonId);
  const swapWith = direction === "up" ? index - 1 : index + 1;
  if (index < 0 || swapWith < 0 || swapWith >= rows.length) return;

  // Normalise positions to 1..n in current order, then swap the two.
  for (let i = 0; i < rows.length; i++) {
    const target = i === index ? swapWith + 1 : i === swapWith ? index + 1 : i + 1;
    if (rows[i].position !== target) {
      await supabase.from("lessons").update({ position: target }).eq("id", rows[i].id);
    }
  }

  revalidateClassPaths(classId);
}

// ─── Materials ──────────────────────────────────────────────────────────────

export async function addLinkMaterialAction(formData: FormData): Promise<void> {
  const lessonId = str(formData, "lessonId");
  const title = str(formData, "title");
  const url = str(formData, "url");
  if (!title || !url) backTo(formData, "error", "A link material needs a title and a link.");
  if (!/^https:\/\//i.test(url)) backTo(formData, "error", "The link must start with https://");

  const supabase = await createClient();
  const classId = await classIdForLesson(supabase, lessonId);
  const ctx = await requireClassManager(classId);

  const { data, error } = await supabase
    .from("materials")
    .insert({ lesson_id: lessonId, title, kind: "link", url, created_by: ctx.userId })
    .select("id")
    .single();
  if (error) backTo(formData, "error", `Could not add: ${error.message}`);
  await logActivity(supabase, ctx.userId, "material.link_added", "material", data.id, { lesson_id: lessonId, title });

  revalidateClassPaths(classId);
  backTo(formData, "notice", `Link “${title}” added.`);
}

/** Called by the upload component AFTER the file is safely in storage. */
export async function addFileMaterialAction(formData: FormData): Promise<void> {
  const lessonId = str(formData, "lessonId");
  const title = str(formData, "title");
  const storagePath = str(formData, "storagePath");
  if (!title || !storagePath) backTo(formData, "error", "The upload did not complete. Please try again.");

  const supabase = await createClient();
  const classId = await classIdForLesson(supabase, lessonId);
  const ctx = await requireClassManager(classId);

  const { data, error } = await supabase
    .from("materials")
    .insert({
      lesson_id: lessonId,
      title,
      kind: "file",
      storage_path: storagePath,
      file_name: str(formData, "fileName") || null,
      mime_type: str(formData, "mimeType") || null,
      size_bytes: Number(str(formData, "sizeBytes")) || null,
      created_by: ctx.userId,
    })
    .select("id")
    .single();
  if (error) backTo(formData, "error", `Could not save the file record: ${error.message}`);
  await logActivity(supabase, ctx.userId, "material.file_added", "material", data.id, { lesson_id: lessonId, title });

  revalidateClassPaths(classId);
  backTo(formData, "notice", `File “${title}” added.`);
}

export async function deleteMaterialAction(formData: FormData): Promise<void> {
  const materialId = str(formData, "materialId");
  const supabase = await createClient();
  const { data: material } = await supabase
    .from("materials")
    .select("id, lesson_id, kind, storage_path")
    .eq("id", materialId)
    .single();
  if (!material) return;
  const classId = await classIdForLesson(supabase, material.lesson_id as string);
  const ctx = await requireClassManager(classId);

  if (material.kind === "file" && material.storage_path) {
    await supabase.storage.from("materials").remove([material.storage_path as string]);
  }
  const { error } = await supabase.from("materials").delete().eq("id", materialId);
  if (error) throw new Error(error.message);
  await logActivity(supabase, ctx.userId, "material.deleted", "material", materialId, { lesson_id: material.lesson_id });

  revalidateClassPaths(classId);
}

// ─── Live sessions ──────────────────────────────────────────────────────────

/** Form times are Nigerian time (WAT, UTC+1) — stored with that offset. */
function watToIso(localValue: string): string | null {
  if (!localValue) return null;
  const withSeconds = localValue.length === 16 ? `${localValue}:00` : localValue;
  return `${withSeconds}+01:00`;
}

export async function saveLiveSessionAction(formData: FormData): Promise<void> {
  const classId = str(formData, "classId");
  const title = str(formData, "title");
  const startsAt = watToIso(str(formData, "startsAt"));
  if (!title || !startsAt) backTo(formData, "error", "A live session needs a title, a date and a start time.");
  const endsAt = watToIso(str(formData, "endsAt"));
  if (endsAt && endsAt <= startsAt!)
    backTo(formData, "error", "The end time must be after the start time.");
  const ctx = await requireClassManager(classId);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("live_sessions")
    .insert({
      class_id: classId,
      title,
      starts_at: startsAt,
      ends_at: endsAt,
      notes: str(formData, "notes") || null,
      created_by: ctx.userId,
    })
    .select("id")
    .single();
  if (error) backTo(formData, "error", `Could not schedule: ${error.message}`);
  await logActivity(supabase, ctx.userId, "live_session.created", "live_session", data.id, { class_id: classId, title });

  revalidateClassPaths(classId);
  backTo(formData, "notice", `Live session “${title}” scheduled.`);
}

export async function deleteLiveSessionAction(formData: FormData): Promise<void> {
  const classId = str(formData, "classId");
  const sessionId = str(formData, "sessionId");
  const ctx = await requireClassManager(classId);

  const supabase = await createClient();
  const { error } = await supabase.from("live_sessions").delete().eq("id", sessionId);
  if (error) throw new Error(error.message);
  await logActivity(supabase, ctx.userId, "live_session.deleted", "live_session", sessionId, { class_id: classId });

  revalidateClassPaths(classId);
}

// ─── Student progress ───────────────────────────────────────────────────────

export async function toggleLessonCompleteAction(formData: FormData): Promise<void> {
  const ctx = await requireUser();
  const lessonId = str(formData, "lessonId");
  if (!lessonId) return;

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("lesson_progress")
    .select("id")
    .eq("lesson_id", lessonId)
    .eq("student_id", ctx.userId)
    .maybeSingle();

  if (existing) {
    await supabase.from("lesson_progress").delete().eq("id", existing.id);
  } else {
    const { error } = await supabase
      .from("lesson_progress")
      .insert({ lesson_id: lessonId, student_id: ctx.userId });
    if (error) throw new Error(error.message);
  }

  const classId = await classIdForLesson(supabase, lessonId).catch(() => null);
  if (classId) revalidateClassPaths(classId);
}
