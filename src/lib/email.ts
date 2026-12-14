/**
 * Transactional email via Resend (Phase 5).
 *
 * Dormant until the owner configures it: set RESEND_API_KEY and EMAIL_FROM
 * (e.g. "CORE REPUBLIC <no-reply@yourdomain>") in the deployment
 * environment and emails start flowing with no code change. Until then
 * every call is a silent no-op, and email failure never blocks the action
 * that triggered it — in-app notifications are the primary channel.
 */
export function emailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendEmail({
  to,
  subject,
  text,
}: {
  to: string | string[];
  subject: string;
  text: string;
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) return;

  const recipients = (Array.isArray(to) ? to : [to]).filter(Boolean);
  if (recipients.length === 0) return;

  try {
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: recipients, subject, text }),
    });
  } catch {
    // Email is best-effort; the in-app notification already landed.
  }
}
