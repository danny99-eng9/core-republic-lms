import { createClient } from "@/lib/supabase/server";

type Client = Awaited<ReturnType<typeof createClient>>;

export interface MaterialView {
  id: string;
  title: string;
  kind: "file" | "link";
  url: string | null;
  file_name: string | null;
  size_bytes: number | null;
  storage_path: string | null;
  signed_url: string | null;
}

export interface LessonView {
  id: string;
  title: string;
  description: string | null;
  position: number;
  materials: MaterialView[];
}

export interface LiveSessionView {
  id: string;
  title: string;
  starts_at: string;
  ends_at: string | null;
  notes: string | null;
}

/**
 * Lessons of a class with their materials. File materials get a signed
 * download URL (1 hour) — the bucket is private, so the URL is the only
 * way in, and RLS decides who may mint one.
 * Returns [] while migration 0002 has not been run yet.
 */
export async function getLessonsWithMaterials(
  supabase: Client,
  classId: string
): Promise<LessonView[]> {
  const { data: lessons, error } = await supabase
    .from("lessons")
    .select("id, title, description, position")
    .eq("class_id", classId)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });
  if (error || !lessons) return [];

  const { data: materials } = await supabase
    .from("materials")
    .select("id, lesson_id, title, kind, url, storage_path, file_name, size_bytes")
    .in("lesson_id", lessons.map((l) => l.id))
    .order("created_at", { ascending: true });

  const byLesson = new Map<string, MaterialView[]>();
  for (const m of materials ?? []) {
    let signedUrl: string | null = null;
    if (m.kind === "file" && m.storage_path) {
      const { data: signed } = await supabase.storage
        .from("materials")
        .createSignedUrl(m.storage_path as string, 3600);
      signedUrl = signed?.signedUrl ?? null;
    }
    const view: MaterialView = {
      id: m.id as string,
      title: m.title as string,
      kind: m.kind as "file" | "link",
      url: (m.url as string | null) ?? null,
      file_name: (m.file_name as string | null) ?? null,
      size_bytes: (m.size_bytes as number | null) ?? null,
      storage_path: (m.storage_path as string | null) ?? null,
      signed_url: signedUrl,
    };
    const list = byLesson.get(m.lesson_id as string) ?? [];
    list.push(view);
    byLesson.set(m.lesson_id as string, list);
  }

  return lessons.map((l) => ({
    id: l.id as string,
    title: l.title as string,
    description: (l.description as string | null) ?? null,
    position: l.position as number,
    materials: byLesson.get(l.id as string) ?? [],
  }));
}

export async function getLiveSessions(
  supabase: Client,
  classId: string
): Promise<LiveSessionView[]> {
  const { data, error } = await supabase
    .from("live_sessions")
    .select("id, title, starts_at, ends_at, notes")
    .eq("class_id", classId)
    .order("starts_at", { ascending: true });
  if (error || !data) return [];
  return data as LiveSessionView[];
}

/** The class's standing meeting link; null while unset (or pre-migration). */
export async function getMeetingUrl(
  supabase: Client,
  classId: string
): Promise<string | null> {
  const { data, error } = await supabase
    .from("classes")
    .select("meeting_url")
    .eq("id", classId)
    .maybeSingle();
  if (error || !data) return null;
  return (data.meeting_url as string | null) ?? null;
}

/** Session times are shown in Nigerian time, as they were entered. */
export function formatSessionTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: "Africa/Lagos",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function formatBytes(bytes: number | null): string {
  if (bytes == null) return "";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
