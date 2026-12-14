"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { submitAssignmentAction } from "@/features/assessment/actions";
import {
  MATERIAL_ACCEPT,
  MATERIAL_TYPES_TEXT,
  isAllowedMaterialFile,
} from "@/features/learning/material-types";

/**
 * Student submission: a typed answer, an uploaded file, or both. The file
 * goes straight from the browser to the private "submissions" bucket
 * (path: {classId}/{assignmentId}/{studentId}/{file}), then the server
 * action records the submission.
 */
export function SubmissionForm({
  classId,
  assignmentId,
  studentId,
  back,
  initialBody,
  hasExistingFile,
  submitLabel,
}: {
  classId: string;
  assignmentId: string;
  studentId: string;
  back: string;
  initialBody: string;
  hasExistingFile: boolean;
  submitLabel: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [body, setBody] = useState(initialBody);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit() {
    const file = fileRef.current?.files?.[0];
    if (!body.trim() && !file && !hasExistingFile) {
      setError("Write your answer, attach a file, or both, before submitting.");
      return;
    }
    if (file && !isAllowedMaterialFile(file.name)) {
      setError(
        "That file type is not supported. Please upload PDF, Word, PowerPoint, Excel, text or an image (PNG, JPG)."
      );
      return;
    }
    if (file && file.size > 50 * 1024 * 1024) {
      setError("That file is over 50 MB. Please compress it and try again.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.set("assignmentId", assignmentId);
      formData.set("classId", classId);
      formData.set("back", back);
      formData.set("bodyText", body.trim());

      if (file) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-");
        const path = `${classId}/${assignmentId}/${studentId}/${crypto.randomUUID()}-${safeName}`;
        const supabase = createClient();
        const { error: uploadError } = await supabase.storage
          .from("submissions")
          .upload(path, file, { contentType: file.type || undefined });
        if (uploadError) throw new Error(uploadError.message);
        formData.set("storagePath", path);
        formData.set("fileName", file.name);
        formData.set("mimeType", file.type);
        formData.set("sizeBytes", String(file.size));
      }

      // On success this redirects back to the class page with a notice.
      await submitAssignmentAction(formData);
    } catch (e) {
      // A successful save ends in a server redirect — let it through.
      if (
        e instanceof Error &&
        (e as { digest?: string }).digest?.startsWith("NEXT_REDIRECT")
      ) {
        throw e;
      }
      setError(e instanceof Error ? e.message : "Submission failed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <Label htmlFor={`submission-body-${assignmentId}`}>Your answer</Label>
        <Textarea
          id={`submission-body-${assignmentId}`}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={5}
          placeholder="Type your answer here…"
          className="mt-1"
        />
      </div>
      <div>
        <Label htmlFor={`submission-file-${assignmentId}`}>
          Attach a file{hasExistingFile ? " (choose a new one to replace your previous file)" : " (optional)"}
        </Label>
        <input
          id={`submission-file-${assignmentId}`}
          ref={fileRef}
          type="file"
          accept={MATERIAL_ACCEPT}
          className="mt-1 block w-full text-sm text-ink file:mr-3 file:rounded-lg file:border file:border-navy-200 file:bg-white file:px-3 file:py-2 file:text-sm file:font-medium"
        />
        <p className="mt-1 text-xs text-ink/60">{MATERIAL_TYPES_TEXT}</p>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <Button type="button" size="sm" variant="gold" disabled={busy} onClick={handleSubmit}>
        {busy ? "Submitting…" : submitLabel}
      </Button>
    </div>
  );
}
