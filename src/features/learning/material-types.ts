/**
 * File types allowed for lesson note uploads: documents, spreadsheets,
 * presentations, images and plain text. Shared by the upload form
 * (client check + file picker filter) and the server action (backstop),
 * so both sides enforce exactly the same list.
 */
export const MATERIAL_EXTENSIONS = [
  "pdf",
  "doc",
  "docx",
  "ppt",
  "pptx",
  "xls",
  "xlsx",
  "txt",
  "csv",
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "bmp",
  "zip",
] as const;

/** Value for the file input's accept attribute. */
export const MATERIAL_ACCEPT = MATERIAL_EXTENSIONS.map((e) => `.${e}`).join(",");

/** Human-readable list shown under the upload field. */
export const MATERIAL_TYPES_TEXT =
  "PDF, Word, PowerPoint, Excel, text or images (PNG, JPG) — up to 50 MB.";

export function materialExtension(fileName: string | null | undefined): string {
  if (!fileName) return "";
  const dot = fileName.lastIndexOf(".");
  return dot >= 0 ? fileName.slice(dot + 1).toLowerCase() : "";
}

export function isAllowedMaterialFile(fileName: string | null | undefined): boolean {
  return (MATERIAL_EXTENSIONS as readonly string[]).includes(
    materialExtension(fileName)
  );
}

/** Short badge label for a stored material, e.g. "PDF", "Word", "Image". */
export function materialTypeLabel(fileName: string | null | undefined): string {
  switch (materialExtension(fileName)) {
    case "pdf":
      return "PDF";
    case "doc":
    case "docx":
      return "Word";
    case "ppt":
    case "pptx":
      return "PowerPoint";
    case "xls":
    case "xlsx":
    case "csv":
      return "Excel";
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
    case "webp":
    case "bmp":
      return "Image";
    case "txt":
      return "Text";
    case "zip":
      return "ZIP";
    default:
      return "File";
  }
}

/**
 * Class recordings are shared as links (YouTube unlisted, Google Drive,
 * Vimeo or Loom) rather than uploaded files, so they cost nothing to host
 * and stream well on students' phones. Links to those hosts are presented
 * as recordings with a "Watch recording" button.
 */
const RECORDING_HOSTS = new Set([
  "youtube.com",
  "www.youtube.com",
  "m.youtube.com",
  "youtu.be",
  "vimeo.com",
  "player.vimeo.com",
  "loom.com",
  "www.loom.com",
  "drive.google.com",
]);

export function isRecordingLink(url: string | null | undefined): boolean {
  if (!url) return false;
  try {
    return RECORDING_HOSTS.has(new URL(url).hostname.toLowerCase());
  } catch {
    return false;
  }
}
