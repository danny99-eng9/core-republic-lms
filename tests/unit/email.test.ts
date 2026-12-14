import { afterEach, describe, expect, it, vi } from "vitest";
import { emailConfigured, sendEmail } from "@/lib/email";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("email layer (Resend)", () => {
  it("is dormant until both env vars are set", () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("EMAIL_FROM", "");
    expect(emailConfigured()).toBe(false);

    vi.stubEnv("RESEND_API_KEY", "re_test");
    expect(emailConfigured()).toBe(false);

    vi.stubEnv("EMAIL_FROM", "CORE REPUBLIC <no-reply@example.com>");
    expect(emailConfigured()).toBe(true);
  });

  it("sendEmail is a silent no-op when unconfigured", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("EMAIL_FROM", "");
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    await expect(
      sendEmail({ to: "learner@example.com", subject: "Hi", text: "Hello" })
    ).resolves.toBeUndefined();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("sendEmail never throws when the provider fails", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "CORE REPUBLIC <no-reply@example.com>");
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("network down"));
    await expect(
      sendEmail({ to: "learner@example.com", subject: "Hi", text: "Hello" })
    ).resolves.toBeUndefined();
  });
});
