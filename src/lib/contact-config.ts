import { CONTACT_PHONE } from "@/lib/brand";

/**
 * Public contact channels for /contact.
 *
 * TODO(content): set `email` and `operatingHours` once the team
 * confirms real values — the page only renders slots that are set,
 * so nothing invented ever appears. WhatsApp is derived from the
 * published phone number (08104340258 → +234 810 434 0258); set
 * `whatsappEnabled` to false if that line is not on WhatsApp.
 */
export const CONTACT_CONFIG = {
  phone: CONTACT_PHONE,
  email: null as string | null, // TODO: real CORE REPUBLIC email address
  operatingHours: null as string | null, // TODO: e.g. "Mon–Sat, 8am–6pm WAT"
  whatsappEnabled: true,
} as const;

/** wa.me link for the published number, optionally with a prefilled message. */
export function whatsappLink(message?: string): string {
  const digits = CONTACT_CONFIG.phone.replace(/\D/g, "");
  const international = digits.startsWith("0")
    ? `234${digits.slice(1)}`
    : digits;
  const base = `https://wa.me/${international}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Prefilled WhatsApp handoff for booking an assessment / diagnostic test. */
export function assessmentWhatsappLink(): string {
  return whatsappLink(
    "Hello CORE REPUBLIC, I would like to book an assessment / diagnostic test. Please tell me the next steps."
  );
}
