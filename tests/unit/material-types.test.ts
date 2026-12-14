import { describe, expect, it } from "vitest";
import {
  isAllowedMaterialFile,
  isRecordingLink,
  materialExtension,
  materialTypeLabel,
} from "@/features/learning/material-types";

describe("materialExtension", () => {
  it("lowercases the extension", () => {
    expect(materialExtension("Notes.PDF")).toBe("pdf");
    expect(materialExtension("photo.JPG")).toBe("jpg");
  });
  it("handles missing or extension-less names", () => {
    expect(materialExtension(null)).toBe("");
    expect(materialExtension(undefined)).toBe("");
    expect(materialExtension("README")).toBe("");
  });
  it("uses the last dot", () => {
    expect(materialExtension("maths.week1.docx")).toBe("docx");
  });
});

describe("isAllowedMaterialFile", () => {
  it("allows documents, images and zip", () => {
    for (const name of [
      "a.pdf",
      "a.doc",
      "a.docx",
      "a.ppt",
      "a.pptx",
      "a.xls",
      "a.xlsx",
      "a.csv",
      "a.txt",
      "a.png",
      "a.jpg",
      "a.jpeg",
      "a.gif",
      "a.webp",
      "a.bmp",
      "a.zip",
    ]) {
      expect(isAllowedMaterialFile(name), name).toBe(true);
    }
  });
  it("rejects executables, scripts and unknown types", () => {
    for (const name of ["a.exe", "a.sh", "a.js", "a.html", "a.mp4", "a", ""]) {
      expect(isAllowedMaterialFile(name), name).toBe(false);
    }
    expect(isAllowedMaterialFile(null)).toBe(false);
  });
});

describe("materialTypeLabel", () => {
  it("labels each family", () => {
    expect(materialTypeLabel("a.pdf")).toBe("PDF");
    expect(materialTypeLabel("a.docx")).toBe("Word");
    expect(materialTypeLabel("a.pptx")).toBe("PowerPoint");
    expect(materialTypeLabel("a.xlsx")).toBe("Excel");
    expect(materialTypeLabel("a.png")).toBe("Image");
    expect(materialTypeLabel("a.txt")).toBe("Text");
    expect(materialTypeLabel("a.zip")).toBe("ZIP");
    expect(materialTypeLabel("a.bin")).toBe("File");
  });
});

describe("isRecordingLink", () => {
  it("recognises recording hosts", () => {
    expect(isRecordingLink("https://www.youtube.com/watch?v=abc")).toBe(true);
    expect(isRecordingLink("https://youtu.be/abc")).toBe(true);
    expect(isRecordingLink("https://drive.google.com/file/d/abc")).toBe(true);
    expect(isRecordingLink("https://vimeo.com/123")).toBe(true);
    expect(isRecordingLink("https://www.loom.com/share/abc")).toBe(true);
  });
  it("rejects other links and junk", () => {
    expect(isRecordingLink("https://example.com/video")).toBe(false);
    expect(isRecordingLink("https://youtube.com.evil.example/")).toBe(false);
    expect(isRecordingLink("not a url")).toBe(false);
    expect(isRecordingLink(null)).toBe(false);
    expect(isRecordingLink("")).toBe(false);
  });
});
