/**
 * Small shared security helpers (31 Dec 2026 hardening pass).
 */

/**
 * Returns the value only if it is a safe same-site path, else the fallback.
 * Rejects protocol-relative ("//evil.com"), backslash tricks ("/\evil.com",
 * which some browsers normalise to "//evil.com"), absolute URLs and
 * control characters — the classic open-redirect shapes.
 */
export function safeInternalPath(
  value: string | null | undefined,
  fallback = "/"
): string {
  if (!value) return fallback;
  if (!value.startsWith("/")) return fallback;
  if (value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value.includes("\\")) return fallback;
  if (/[\u0000-\u001f\u007f]/.test(value)) return fallback;
  return value;
}

/**
 * Neutralises spreadsheet formula injection in CSV cells: a cell starting
 * with =, +, -, @ (or tab/CR before them) can execute as a formula when the
 * export is opened in Excel/Sheets. Prefixing with an apostrophe keeps the
 * text readable but inert.
 */
export function csvSafeCell(value: string | number | null): string {
  if (value == null) return "";
  let text = String(value);
  if (/^[\t\r]*[=+\-@]/.test(text)) text = `'${text}`;
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/** True when an uploaded-file storage path sits exactly where it should. */
export function isExpectedStoragePath(
  path: string,
  expectedPrefix: string
): boolean {
  if (!path.startsWith(expectedPrefix)) return false;
  const rest = path.slice(expectedPrefix.length);
  return (
    rest.length > 0 &&
    !rest.includes("/") &&
    !rest.includes("..") &&
    !rest.includes("\\")
  );
}
