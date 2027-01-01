"use server";

import { revalidatePath } from "next/cache";
import { isExpectedStoragePath, safeInternalPath } from "@/lib/security";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireApproved } from "@/lib/auth/guards";
import { hasRole, type UserContext } from "@/lib/auth/session";
import { isAllowedMaterialFile } from "@/features/learning/material-types";
import { sendEmail } from "@/lib/email";

/**
 * Phase 4 — Assessment.
 * Assignments are set by the class's teachers or an administrator.
 * Students submit a typed answer and/or an uploaded file (browser-direct
 * to the private "submissions" bucket, then recorded here). Grades live in
 * their own table so students can never write them; RLS enforces the same
 * rules at the database level.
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

function revalidateClassPaths(classId: string): void {
  revalidatePath(`/teacher/classes/${classId}`);
  revalidatePath(`/admin/classes/${classId}`);
  revalidatePath(`/student/classes/${classId}`);
  revalidatePath("/student/courses");
}

/** Due date + time are entered in Nigerian time, stored with +01:00. */
function dueAtIso(date: string, time: string): string | null {
  if (!date) return null;
  return `${date}T${time || "23:59"}:00+01:00`;
}

// ─── Assignments (teacher / admin) ──────────────────────────────────────────

export async function saveAssignmentAction(formData: FormData): Promise<void> {
  const classId = str(formData, "classId");
  const assignmentId = str(formData, "assignmentId");
  const title = str(formData, "title");
  if (!title) backTo(formData, "error", "An assignment needs a title.");
  const ctx = await requireClassManager(classId);

  const maxMarks = Number(str(formData, "maxMarks") || "100");
  if (!Number.isFinite(maxMarks) || maxMarks <= 0 || maxMarks > 10000)
    backTo(formData, "error", "Maximum marks must be a number above zero, e.g. 20 or 100.");

  const values = {
    title,
    instructions: str(formData, "instructions") || null,
    due_at: dueAtIso(str(formData, "dueDate"), str(formData, "dueTime")),
    max_marks: maxMarks,
    allow_resubmission: formData.get("allowResubmission") === "on",
    is_published: formData.get("isPublished") === "on",
  };

  const supabase = await createClient();
  if (assignmentId) {
    const { error } = await supabase
      .from("assignments")
      .update(values)
      .eq("id", assignmentId)
      .eq("class_id", classId);
    if (error) backTo(formData, "error", `Could not save the assignment: ${error.message}`);
    await logActivity(supabase, ctx.userId, "assignment.updated", "assignment", assignmentId, { title });
    revalidateClassPaths(classId);
    backTo(formData, "notice", `Assignment “${title}” updated.`);
  }

  const { data, error } = await supabase
    .from("assignments")
    .insert({ ...values, class_id: classId, created_by: ctx.userId })
    .select("id")
    .single();
  if (error) backTo(formData, "error", `Could not create the assignment: ${error.message}`);
  await logActivity(supabase, ctx.userId, "assignment.created", "assignment", data.id, { title });

  revalidateClassPaths(classId);
  backTo(
    formData,
    "notice",
    values.is_published
      ? `Assignment “${title}” published — learners can see it in their class.`
      : `Assignment “${title}” saved as a draft — learners cannot see it yet.`
  );
}

export async function deleteAssignmentAction(formData: FormData): Promise<void> {
  const classId = str(formData, "classId");
  const assignmentId = str(formData, "assignmentId");
  const ctx = await requireClassManager(classId);

  const supabase = await createClient();
  // Remove uploaded submission files before the cascading delete.
  const { data: submissions } = await supabase
    .from("submissions")
    .select("storage_path")
    .eq("assignment_id", assignmentId)
    .not("storage_path", "is", null);
  const paths = (submissions ?? [])
    .map((s) => s.storage_path as string)
    .filter(Boolean);
  if (paths.length > 0) await supabase.storage.from("submissions").remove(paths);

  const { error } = await supabase
    .from("assignments")
    .delete()
    .eq("id", assignmentId)
    .eq("class_id", classId);
  if (error) backTo(formData, "error", `Could not delete the assignment: ${error.message}`);
  await logActivity(supabase, ctx.userId, "assignment.deleted", "assignment", assignmentId);

  revalidateClassPaths(classId);
  backTo(formData, "notice", "Assignment deleted, with its submissions and grades.");
}

// ─── Submissions (student) ──────────────────────────────────────────────────

/**
 * Called by the submission form AFTER any file is safely in storage.
 * One submission per student per assignment; resubmitting replaces it
 * unless it has been graded or the assignment forbids resubmission.
 */
export async function submitAssignmentAction(formData: FormData): Promise<void> {
  const assignmentId = str(formData, "assignmentId");
  const classId = str(formData, "classId");
  const bodyText = str(formData, "bodyText");
  const storagePath = str(formData, "storagePath");
  const fileName = str(formData, "fileName");
  const ctx = await requireApproved();

  if (storagePath && !isAllowedMaterialFile(fileName))
    backTo(
      formData,
      "error",
      "That file type is not supported. Please upload PDF, Word, PowerPoint, Excel, text or an image (PNG, JPG)."
    );

  const supabase = await createClient();

  const { data: assignment } = await supabase
    .from("assignments")
    .select("id, class_id, title, due_at, allow_resubmission, is_published")
    .eq("id", assignmentId)
    .maybeSingle();
  if (!assignment || !assignment.is_published)
    backTo(formData, "error", "This assignment is not open for submissions.");

  const { data: enrollment } = await supabase
    .from("enrollments")
    .select("id")
    .eq("class_id", assignment.class_id)
    .eq("student_id", ctx.userId)
    .maybeSingle();
  if (!enrollment)
    backTo(formData, "error", "You are not enrolled in this class.");

  // The recorded path must be this student's own upload for this
  // assignment — never an arbitrary bucket path supplied by the client.
  if (
    storagePath &&
    !isExpectedStoragePath(
      storagePath,
      `${assignment.class_id}/${assignmentId}/${ctx.userId}/`
    )
  ) {
    backTo(formData, "error", "The upload did not complete. Please try again.");
  }
  if (storagePath && Number(str(formData, "sizeBytes")) > 50 * 1024 * 1024) {
    await supabase.storage.from("submissions").remove([storagePath]);
    backTo(formData, "error", "That file is over 50 MB. Please compress it and try again.");
  }

  const { data: existing } = await supabase
    .from("submissions")
    .select("id, storage_path, file_name, mime_type, size_bytes")
    .eq("assignment_id", assignmentId)
    .eq("student_id", ctx.userId)
    .maybeSingle();

  if (existing) {
    const { data: grade } = await supabase
      .from("grades")
      .select("id")
      .eq("submission_id", existing.id)
      .maybeSingle();
    if (grade)
      backTo(formData, "error", "This assignment has already been graded, so it can no longer be changed.");
    if (!assignment.allow_resubmission)
      backTo(formData, "error", "You have already submitted this assignment, and resubmission is not allowed.");
  }

  // No new file chosen on a resubmission keeps the previously uploaded one.
  const keepExistingFile = !storagePath && Boolean(existing?.storage_path);
  if (!bodyText && !storagePath && !keepExistingFile)
    backTo(formData, "error", "Write your answer, attach a file, or both, before submitting.");

  const values = {
    assignment_id: assignmentId,
    student_id: ctx.userId,
    body_text: bodyText || null,
    storage_path: storagePath || (existing?.storage_path as string | null) || null,
    file_name: storagePath
      ? fileName || null
      : ((existing?.file_name as string | null) ?? null),
    mime_type: storagePath
      ? str(formData, "mimeType") || null
      : ((existing?.mime_type as string | null) ?? null),
    size_bytes: storagePath
      ? Number(str(formData, "sizeBytes")) || null
      : ((existing?.size_bytes as number | null) ?? null),
    submitted_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("submissions")
    .upsert(values, { onConflict: "assignment_id,student_id" })
    .select("id")
    .single();
  if (error) backTo(formData, "error", `Could not save your submission: ${error.message}`);

  // Replaced file: remove the previous upload so storage stays tidy.
  if (
    existing?.storage_path &&
    existing.storage_path !== storagePath
  ) {
    await supabase.storage
      .from("submissions")
      .remove([existing.storage_path as string]);
  }

  await logActivity(
    supabase,
    ctx.userId,
    existing ? "submission.resubmitted" : "submission.created",
    "submission",
    data.id,
    { assignment_id: assignmentId, title: assignment.title }
  );

  revalidateClassPaths(classId || (assignment.class_id as string));
  const late =
    assignment.due_at != null &&
    Date.now() > new Date(assignment.due_at as string).getTime();
  backTo(
    formData,
    "notice",
    late
      ? `Submitted — note this was after the due time, so it is marked late.`
      : `Submitted. Your teacher can now see your work for “${assignment.title}”.`
  );
}

// ─── Grading (teacher / admin) ──────────────────────────────────────────────

export async function gradeSubmissionAction(formData: FormData): Promise<void> {
  const classId = str(formData, "classId");
  const submissionId = str(formData, "submissionId");
  const ctx = await requireClassManager(classId);

  const marks = Number(str(formData, "marks"));
  if (!Number.isFinite(marks) || marks < 0)
    backTo(formData, "error", "Enter the marks obtained, e.g. 15 or 15.5.");

  const supabase = await createClient();
  const { data: submission } = await supabase
    .from("submissions")
    .select(
      "id, assignment_id, student_id, assignments(title, max_marks, class_id), profiles!submissions_student_id_fkey(email)"
    )
    .eq("id", submissionId)
    .maybeSingle();
  const assignment = (
    submission as unknown as {
      assignments: { title: string; max_marks: number; class_id: string } | null;
    } | null
  )?.assignments;
  if (!submission || !assignment || assignment.class_id !== classId)
    backTo(formData, "error", "That submission does not belong to this class.");
  if (marks > Number(assignment.max_marks))
    backTo(
      formData,
      "error",
      `Marks cannot be more than the maximum of ${assignment.max_marks}.`
    );

  const { error } = await supabase.from("grades").upsert(
    {
      submission_id: submissionId,
      marks_obtained: marks,
      feedback: str(formData, "feedback") || null,
      graded_by: ctx.userId,
      graded_at: new Date().toISOString(),
    },
    { onConflict: "submission_id" }
  );
  if (error) backTo(formData, "error", `Could not save the grade: ${error.message}`);
  await logActivity(supabase, ctx.userId, "submission.graded", "submission", submissionId, { marks });

  const studentEmail = (
    submission as unknown as { profiles: { email: string } | null } | null
  )?.profiles?.email;
  if (studentEmail) {
    const feedback = str(formData, "feedback");
    await sendEmail({
      to: studentEmail,
      subject: `CORE REPUBLIC: “${assignment.title}” graded`,
      text:
        `Your assignment “${assignment.title}” has been graded: ${marks} / ${assignment.max_marks}.` +
        (feedback ? `\n\nTeacher feedback: ${feedback}` : "") +
        `\n\nSign in to see your result: https://core-republic-lms.vercel.app/student/classes/${classId}`,
    });
  }

  revalidateClassPaths(classId);
  revalidatePath(back(formData));
  backTo(formData, "notice", "Grade saved — the learner can now see their result and feedback.");
}
