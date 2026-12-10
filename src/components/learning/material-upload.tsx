"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { createClient } from "@/lib/supabase/client";
import { addFileMaterialAction } from "@/features/learning/actions";
import {
  MATERIAL_ACCEPT,
  MATERIAL_TYPES_TEXT,
  isAllowedMaterialFile,
} from "@/features/learning/material-types";

/**
 * Uploads a material file straight from the browser to the private
 * "materials" storage bucket (path: {classId}/{lessonId}/{file}), then
 * records it through the server action. Direct upload avoids server
 * payload limits for larger PDFs and slide decks.
 */
export function MaterialUploadForm({
  classId,
  lessonId,
  back,
}: {
  classId: string;
  lessonId: string;
  back: string;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload() {
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError("Choose a file first.");
      return;
    }
    if (!isAllowedMaterialFile(file.name)) {
      setError(
        "That file type is not supported. Please upload " +
          "PDF, Word, PowerPoint, Excel, text or an image (PNG, JPG)."
      );
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError("That file is over 50 MB. Please compress it or share it as a link instead.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, "-");
      const path = `${classId}/${lessonId}/${crypto.randomUUID()}-${safeName}`;
      const supabase = createClient();
      const { error: uploadError } = await supabase.storage
        .from("materials")
        .upload(path, file, { contentType: file.type || undefined });
      if (uploadError) throw new Error(uploadError.message);

      const formData = new FormData();
      formData.set("lessonId", lessonId);
      formData.set("back", back);
      formData.set("title", title.trim() || file.name);
      formData.set("storagePath", path);
      formData.set("fileName", file.name);
      formData.set("mimeType", file.type);
      formData.set("sizeBytes", String(file.size));
      // On success this redirects back to the class page with a notice.
      await addFileMaterialAction(formData);
    } catch (e) {
      // A successful save ends in a server redirect — let it through.
      if (
        e instanceof Error &&
        (e as { digest?: string }).digest?.startsWith("NEXT_REDIRECT")
      ) {
        throw e;
      }
      setError(e instanceof Error ? e.message : "Upload failed. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label htmlFor={`file-title-${lessonId}`}>File title</Label>
          <Input
            id={`file-title-${lessonId}`}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Week 1 notes"
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor={`file-input-${lessonId}`}>Choose file</Label>
          <input
            id={`file-input-${lessonId}`}
            ref={fileRef}
            type="file"
            accept={MATERIAL_ACCEPT}
            className="mt-1 block w-full text-sm text-ink file:mr-3 file:rounded-lg file:border file:border-navy-200 file:bg-white file:px-3 file:py-2 file:text-sm file:font-medium"
          />
        </div>
      </div>
      <p className="text-xs text-ink/60">{MATERIAL_TYPES_TEXT}</p>
      {error ? (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      ) : null}
      <Button type="button" size="sm" variant="gold" disabled={busy} onClick={handleUpload}>
        {busy ? "Uploading…" : "Upload file"}
      </Button>
    </div>
  );
}
