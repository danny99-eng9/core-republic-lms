import { describe, expect, it } from "vitest";
import {
  csvSafeCell,
  isExpectedStoragePath,
  safeInternalPath,
} from "@/lib/security";

describe("safeInternalPath", () => {
  it("allows normal same-site paths", () => {
    expect(safeInternalPath("/admin/classes")).toBe("/admin/classes");
    expect(safeInternalPath("/login?next=/student")).toBe("/login?next=/student");
  });
  it("rejects open-redirect shapes", () => {
    expect(safeInternalPath("//evil.com")).toBe("/");
    expect(safeInternalPath("/\\evil.com")).toBe("/");
    expect(safeInternalPath("https://evil.com")).toBe("/");
    expect(safeInternalPath("javascript:alert(1)")).toBe("/");
    expect(safeInternalPath(null)).toBe("/");
    expect(safeInternalPath("")).toBe("/");
  });
});

describe("csvSafeCell", () => {
  it("neutralises formula injection", () => {
    expect(csvSafeCell("=SUM(A1:A9)")).toBe("'=SUM(A1:A9)");
    expect(csvSafeCell("@cmd")).toBe("'@cmd");
    expect(csvSafeCell("-2+3")).toBe("'-2+3");
  });
  it("quotes commas and quotes as before", () => {
    expect(csvSafeCell('a,"b"')).toBe('"a,""b"""');
    expect(csvSafeCell("Grade 2")).toBe("Grade 2");
    expect(csvSafeCell(null)).toBe("");
  });
});

describe("isExpectedStoragePath", () => {
  it("accepts the expected upload path", () => {
    expect(
      isExpectedStoragePath("class1/lesson1/uuid-notes.pdf", "class1/lesson1/")
    ).toBe(true);
  });
  it("rejects other classes, traversal and nesting", () => {
    expect(
      isExpectedStoragePath("class2/lesson1/uuid-notes.pdf", "class1/lesson1/")
    ).toBe(false);
    expect(
      isExpectedStoragePath("class1/lesson1/../secret.pdf", "class1/lesson1/")
    ).toBe(false);
    expect(
      isExpectedStoragePath("class1/lesson1/sub/file.pdf", "class1/lesson1/")
    ).toBe(false);
  });
});
