"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireRole } from "@/lib/auth/guards";

/**
 * Phase 2 — Core learning administration.
 * Programmes, courses, academic sessions, classes, teacher assignment,
 * enrolment and role management. Every action re-checks the admin role on
 * the server, and RLS enforces the same rule at the database level
 * (all Phase 2 write policies are admin-only).
 */

type Client = Awaited<ReturnType<typeof createClient>>;

function str(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function uniqueSlug(
  supabase: Client,
  table: "programs" | "courses",
  base: string
): Promise<string> {
  const root = base || "item";
  let candidate = root;
  for (let n = 2; n < 50; n++) {
    const { data } = await supabase
      .from(table)
      .select("id")
      .eq("slug", candidate)
      .maybeSingle();
    if (!data) return candidate;
    candidate = `${root}-${n}`;
  }
  return `${root}-${Date.now()}`;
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

function backTo(path: string, key: "notice" | "error", message: string): never {
  redirect(`${path}?${key}=${encodeURIComponent(message)}`);
}

// ─── Programmes ─────────────────────────────────────────────────────────────

export async function saveProgrammeAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const id = str(formData, "id");
  const name = str(formData, "name");
  if (!name) backTo("/admin/programmes", "error", "A programme name is required.");

  const supabase = await createClient();
  const values = {
    name,
    description: str(formData, "description") || null,
    category: str(formData, "category") || null,
    is_public: formData.get("isPublic") === "on",
  };

  if (id) {
    const { error } = await supabase.from("programs").update(values).eq("id", id);
    if (error) backTo("/admin/programmes", "error", `Could not save: ${error.message}`);
    await logActivity(supabase, ctx.userId, "programme.updated", "program", id, { name });
  } else {
    const slug = await uniqueSlug(supabase, "programs", slugify(name));
    const { data, error } = await supabase
      .from("programs")
      .insert({ ...values, slug })
      .select("id")
      .single();
    if (error) backTo("/admin/programmes", "error", `Could not create: ${error.message}`);
    await logActivity(supabase, ctx.userId, "programme.created", "program", data.id, { name });
  }

  revalidatePath("/admin/programmes");
  revalidatePath("/programmes");
  revalidatePath("/");
  backTo("/admin/programmes", "notice", `Programme “${name}” saved.`);
}

export async function deleteProgrammeAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const id = str(formData, "id");
  if (!id) return;

  const supabase = await createClient();
  const { data: programme } = await supabase
    .from("programs")
    .select("name")
    .eq("id", id)
    .maybeSingle();
  const { error } = await supabase.from("programs").delete().eq("id", id);
  if (error)
    backTo("/admin/programmes", "error", `Could not delete: ${error.message}`);
  await logActivity(supabase, ctx.userId, "programme.deleted", "program", id, {
    name: programme?.name ?? null,
  });

  revalidatePath("/admin/programmes");
  revalidatePath("/programmes");
  revalidatePath("/");
  backTo(
    "/admin/programmes",
    "notice",
    `Programme “${programme?.name ?? "Programme"}” deleted permanently. Its courses were kept — they now have no programme.`
  );
}

export async function toggleProgrammeArchivedAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const id = str(formData, "id");
  const archived = str(formData, "archived") === "true";
  if (!id) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("programs")
    .update({ is_archived: !archived })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity(supabase, ctx.userId, archived ? "programme.restored" : "programme.archived", "program", id);

  revalidatePath("/admin/programmes");
  revalidatePath("/programmes");
  revalidatePath("/");
}

// ─── Courses ────────────────────────────────────────────────────────────────

export async function saveCourseAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const id = str(formData, "id");
  const title = str(formData, "title");
  if (!title) backTo("/admin/courses", "error", "A course title is required.");

  const supabase = await createClient();
  const values = {
    title,
    description: str(formData, "description") || null,
    level: str(formData, "level") || null,
    program_id: str(formData, "programId") || null,
    is_public: formData.get("isPublic") === "on",
  };

  if (id) {
    const { error } = await supabase.from("courses").update(values).eq("id", id);
    if (error) backTo("/admin/courses", "error", `Could not save: ${error.message}`);
    await logActivity(supabase, ctx.userId, "course.updated", "course", id, { title });
  } else {
    const slug = await uniqueSlug(supabase, "courses", slugify(title));
    const { data, error } = await supabase
      .from("courses")
      .insert({ ...values, slug })
      .select("id")
      .single();
    if (error) backTo("/admin/courses", "error", `Could not create: ${error.message}`);
    await logActivity(supabase, ctx.userId, "course.created", "course", data.id, { title });
  }

  revalidatePath("/admin/courses");
  revalidatePath("/courses");
  revalidatePath("/");
  backTo("/admin/courses", "notice", `Course “${title}” saved.`);
}

export async function toggleCourseArchivedAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const id = str(formData, "id");
  const archived = str(formData, "archived") === "true";
  if (!id) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("courses")
    .update({ is_archived: !archived })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity(supabase, ctx.userId, archived ? "course.restored" : "course.archived", "course", id);

  revalidatePath("/admin/courses");
  revalidatePath("/courses");
  revalidatePath("/");
}

/**
 * Best-effort removal of stored material files for a set of classes, so
 * deleting a course/class does not orphan files in the private bucket.
 * (The database rows cascade; storage objects do not.)
 */
async function removeStoredFilesForClasses(
  supabase: Client,
  classIds: string[]
): Promise<void> {
  if (classIds.length === 0) return;
  try {
    const { data: lessons } = await supabase
      .from("lessons")
      .select("id")
      .in("class_id", classIds);
    const lessonIds = (lessons ?? []).map((l) => l.id as string);
    if (lessonIds.length > 0) {
      const { data: files } = await supabase
        .from("materials")
        .select("storage_path")
        .in("lesson_id", lessonIds)
        .eq("kind", "file");
      const paths = (files ?? [])
        .map((f) => f.storage_path as string | null)
        .filter(Boolean) as string[];
      if (paths.length > 0)
        await supabase.storage.from("materials").remove(paths);
    }
    // Phase 4: uploaded assignment submissions live in their own bucket.
    const { data: assignments } = await supabase
      .from("assignments")
      .select("id")
      .in("class_id", classIds);
    const assignmentIds = (assignments ?? []).map((a) => a.id as string);
    if (assignmentIds.length > 0) {
      const { data: submissionFiles } = await supabase
        .from("submissions")
        .select("storage_path")
        .in("assignment_id", assignmentIds)
        .not("storage_path", "is", null);
      const paths = (submissionFiles ?? [])
        .map((f) => f.storage_path as string | null)
        .filter(Boolean) as string[];
      if (paths.length > 0)
        await supabase.storage.from("submissions").remove(paths);
    }
  } catch {
    // File cleanup must never block the deletion the admin confirmed.
  }
}

export async function deleteCourseAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const id = str(formData, "id");
  if (!id) return;

  const supabase = await createClient();
  const { data: course } = await supabase
    .from("courses")
    .select("title")
    .eq("id", id)
    .maybeSingle();
  const { data: classes } = await supabase
    .from("classes")
    .select("id")
    .eq("course_id", id);
  await removeStoredFilesForClasses(
    supabase,
    (classes ?? []).map((c) => c.id as string)
  );

  // The delete cascades: classes, enrolments, teacher assignments, lessons,
  // materials, live sessions, assignments, submissions, grades and
  // student progress under this course go too.
  const { error } = await supabase.from("courses").delete().eq("id", id);
  if (error) backTo("/admin/courses", "error", `Could not delete: ${error.message}`);
  await logActivity(supabase, ctx.userId, "course.deleted", "course", id, {
    title: course?.title ?? null,
    classes_deleted: (classes ?? []).length,
  });

  revalidatePath("/admin/courses");
  revalidatePath("/admin/classes");
  revalidatePath("/courses");
  revalidatePath("/");
  backTo(
    "/admin/courses",
    "notice",
    `Course “${course?.title ?? "Course"}” and everything under it deleted permanently.`
  );
}

export async function deleteClassAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const id = str(formData, "id");
  if (!id) return;

  const supabase = await createClient();
  const { data: klass } = await supabase
    .from("classes")
    .select("name")
    .eq("id", id)
    .maybeSingle();
  await removeStoredFilesForClasses(supabase, [id]);

  // The delete cascades: enrolments, teacher assignments, lessons,
  // materials, live sessions, assignments, submissions, grades and
  // student progress in this class go too.
  const { error } = await supabase.from("classes").delete().eq("id", id);
  if (error) backTo("/admin/classes", "error", `Could not delete: ${error.message}`);
  await logActivity(supabase, ctx.userId, "class.deleted", "class", id, {
    name: klass?.name ?? null,
  });

  revalidatePath("/admin/classes");
  backTo(
    "/admin/classes",
    "notice",
    `Class “${klass?.name ?? "Class"}” and everything in it deleted permanently.`
  );
}

// ─── Academic sessions ──────────────────────────────────────────────────────

export async function saveSessionAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const name = str(formData, "name");
  if (!name) backTo("/admin/classes", "error", "A session name is required.");

  const supabase = await createClient();
  const isCurrent = formData.get("isCurrent") === "on";
  if (isCurrent) {
    await supabase.from("academic_sessions").update({ is_current: false }).eq("is_current", true);
  }
  const { data, error } = await supabase
    .from("academic_sessions")
    .insert({
      name,
      starts_on: str(formData, "startsOn") || null,
      ends_on: str(formData, "endsOn") || null,
      is_current: isCurrent,
    })
    .select("id")
    .single();
  if (error) backTo("/admin/classes", "error", `Could not create the session: ${error.message}`);
  await logActivity(supabase, ctx.userId, "session.created", "academic_session", data.id, { name });

  revalidatePath("/admin/classes");
  backTo("/admin/classes", "notice", `Session “${name}” created.`);
}

export async function setCurrentSessionAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const id = str(formData, "id");
  if (!id) return;

  const supabase = await createClient();
  await supabase.from("academic_sessions").update({ is_current: false }).eq("is_current", true);
  const { error } = await supabase
    .from("academic_sessions")
    .update({ is_current: true })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity(supabase, ctx.userId, "session.set_current", "academic_session", id);

  revalidatePath("/admin/classes");
}

export async function deleteSessionAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const id = str(formData, "id");
  if (!id) return;

  const supabase = await createClient();
  const { error } = await supabase.from("academic_sessions").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity(supabase, ctx.userId, "session.deleted", "academic_session", id);

  revalidatePath("/admin/classes");
}

// ─── Classes ────────────────────────────────────────────────────────────────

export async function saveClassAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const id = str(formData, "id");
  const name = str(formData, "name");
  const courseId = str(formData, "courseId");
  if (!name || !courseId)
    backTo("/admin/classes", "error", "A class needs a name and a course.");

  const capacityRaw = str(formData, "capacity");
  const capacity = capacityRaw ? Number.parseInt(capacityRaw, 10) : null;
  if (capacityRaw && (Number.isNaN(capacity) || capacity! < 1))
    backTo("/admin/classes", "error", "Capacity must be a whole number of 1 or more, or left blank.");

  const supabase = await createClient();
  const values = {
    name,
    course_id: courseId,
    academic_session_id: str(formData, "sessionId") || null,
    capacity,
  };

  if (id) {
    const { error } = await supabase.from("classes").update(values).eq("id", id);
    if (error) backTo("/admin/classes", "error", `Could not save: ${error.message}`);
    await logActivity(supabase, ctx.userId, "class.updated", "class", id, { name });
  } else {
    const { data, error } = await supabase
      .from("classes")
      .insert(values)
      .select("id")
      .single();
    if (error) backTo("/admin/classes", "error", `Could not create: ${error.message}`);
    await logActivity(supabase, ctx.userId, "class.created", "class", data.id, { name });
  }

  revalidatePath("/admin/classes");
  backTo("/admin/classes", "notice", `Class “${name}” saved.`);
}

export async function toggleClassArchivedAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const id = str(formData, "id");
  const archived = str(formData, "archived") === "true";
  if (!id) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("classes")
    .update({ is_archived: !archived })
    .eq("id", id);
  if (error) throw new Error(error.message);
  await logActivity(supabase, ctx.userId, archived ? "class.restored" : "class.archived", "class", id);

  revalidatePath("/admin/classes");
  revalidatePath(`/admin/classes/${id}`);
}

// ─── Teacher assignment ─────────────────────────────────────────────────────

export async function assignTeacherAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const classId = str(formData, "classId");
  const teacherId = str(formData, "teacherId");
  const path = `/admin/classes/${classId}`;
  if (!classId || !teacherId) backTo(path, "error", "Choose a teacher to assign.");

  const supabase = await createClient();
  const isPrimary = formData.get("isPrimary") === "on";
  if (isPrimary) {
    await supabase
      .from("class_teachers")
      .update({ is_primary: false })
      .eq("class_id", classId)
      .eq("is_primary", true);
  }
  const { error } = await supabase.from("class_teachers").insert({
    class_id: classId,
    teacher_id: teacherId,
    is_primary: isPrimary,
  });
  if (error) {
    backTo(
      path,
      "error",
      error.code === "23505"
        ? "That teacher is already assigned to this class."
        : `Could not assign: ${error.message}`
    );
  }
  await logActivity(supabase, ctx.userId, "class.teacher_assigned", "class", classId, { teacher_id: teacherId, is_primary: isPrimary });

  revalidatePath(path);
  backTo(path, "notice", "Teacher assigned.");
}

export async function removeTeacherAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const classId = str(formData, "classId");
  const teacherId = str(formData, "teacherId");
  if (!classId || !teacherId) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("class_teachers")
    .delete()
    .eq("class_id", classId)
    .eq("teacher_id", teacherId);
  if (error) throw new Error(error.message);
  await logActivity(supabase, ctx.userId, "class.teacher_removed", "class", classId, { teacher_id: teacherId });

  revalidatePath(`/admin/classes/${classId}`);
}

// ─── Enrolment ──────────────────────────────────────────────────────────────

export async function enrolStudentAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const classId = str(formData, "classId");
  const studentId = str(formData, "studentId");
  const path = `/admin/classes/${classId}`;
  if (!classId || !studentId) backTo(path, "error", "Choose a learner to enrol.");

  const supabase = await createClient();

  const { data: klass } = await supabase
    .from("classes")
    .select("capacity")
    .eq("id", classId)
    .single();
  if (klass?.capacity != null) {
    const { count } = await supabase
      .from("enrollments")
      .select("id", { count: "exact", head: true })
      .eq("class_id", classId)
      .eq("status", "active");
    if ((count ?? 0) >= klass.capacity)
      backTo(path, "error", "This class is full. Increase its capacity or complete/withdraw another enrolment first.");
  }

  const { error } = await supabase.from("enrollments").insert({
    class_id: classId,
    student_id: studentId,
    enrolled_by: ctx.userId,
    status: "active",
  });
  if (error) {
    backTo(
      path,
      "error",
      error.code === "23505"
        ? "That learner is already enrolled in this class."
        : `Could not enrol: ${error.message}`
    );
  }
  await logActivity(supabase, ctx.userId, "enrollment.created", "class", classId, { student_id: studentId });

  revalidatePath(path);
  backTo(path, "notice", "Learner enrolled.");
}

const ENROLLMENT_STATUSES = ["active", "completed", "withdrawn"] as const;

export async function setEnrollmentStatusAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const enrollmentId = str(formData, "enrollmentId");
  const classId = str(formData, "classId");
  const status = str(formData, "status");
  if (!enrollmentId || !ENROLLMENT_STATUSES.includes(status as (typeof ENROLLMENT_STATUSES)[number])) return;

  const supabase = await createClient();
  const { error } = await supabase
    .from("enrollments")
    .update({ status })
    .eq("id", enrollmentId);
  if (error) throw new Error(error.message);
  await logActivity(supabase, ctx.userId, `enrollment.${status}`, "enrollment", enrollmentId, { class_id: classId });

  revalidatePath(`/admin/classes/${classId}`);
}

export async function removeEnrollmentAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const enrollmentId = str(formData, "enrollmentId");
  const classId = str(formData, "classId");
  if (!enrollmentId) return;

  const supabase = await createClient();
  const { error } = await supabase.from("enrollments").delete().eq("id", enrollmentId);
  if (error) throw new Error(error.message);
  await logActivity(supabase, ctx.userId, "enrollment.removed", "enrollment", enrollmentId, { class_id: classId });

  revalidatePath(`/admin/classes/${classId}`);
}

// ─── User roles (teacher / admin management) ────────────────────────────────

export async function setUserRoleAction(formData: FormData): Promise<void> {
  const ctx = await requireRole("admin");
  const userId = str(formData, "userId");
  const role = str(formData, "role");
  const grant = str(formData, "grant") === "true";
  if (!userId || (role !== "teacher" && role !== "admin")) return;
  if (!grant && role === "admin" && userId === ctx.userId)
    backTo("/admin/users", "error", "You cannot remove your own administrator role.");

  const supabase = await createClient();
  if (grant) {
    const { error } = await supabase
      .from("user_roles")
      .insert({ user_id: userId, role, granted_by: ctx.userId });
    if (error && error.code !== "23505") throw new Error(error.message);
    if (role === "teacher") {
      await supabase
        .from("teacher_profiles")
        .upsert({ user_id: userId }, { onConflict: "user_id", ignoreDuplicates: true });
    }
    await logActivity(supabase, ctx.userId, `role.granted.${role}`, "user", userId);
  } else {
    const { error } = await supabase
      .from("user_roles")
      .delete()
      .eq("user_id", userId)
      .eq("role", role);
    if (error) throw new Error(error.message);
    await logActivity(supabase, ctx.userId, `role.revoked.${role}`, "user", userId);
  }

  revalidatePath("/admin/users");
}
