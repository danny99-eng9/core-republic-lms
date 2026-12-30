"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { CONTACT_CONFIG, whatsappLink } from "@/lib/contact-config";

/**
 * Contact inquiry form.
 *
 * TODO(backend): there is no inquiry endpoint yet, so submitting does
 * NOT claim success — it composes the message and hands off honestly:
 * WhatsApp (prefilled chat the visitor still presses send on) or, once
 * CONTACT_CONFIG.email is set, a mailto draft. Wire this to a real
 * endpoint (e.g. a Supabase table + Resend) when one exists.
 */

interface FieldErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function InquiryForm() {
  const [errors, setErrors] = useState<FieldErrors>({});
  const [handoff, setHandoff] = useState<string | null>(null);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const email = String(data.get("email") ?? "").trim();
    const topic = String(data.get("topic") ?? "General enquiry");
    const message = String(data.get("message") ?? "").trim();

    const nextErrors: FieldErrors = {};
    if (name.length < 2) nextErrors.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Please enter a valid email address.";
    }
    if (message.length < 10) {
      nextErrors.message = "Please write a little more (at least 10 characters).";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setHandoff(null);
      return;
    }

    const composed = `Hello CORE REPUBLIC, my name is ${name}.\nTopic: ${topic}\n${message}\n(Reply to: ${email})`;
    if (CONTACT_CONFIG.whatsappEnabled) {
      window.open(whatsappLink(composed), "_blank", "noopener,noreferrer");
      setHandoff(
        "Your message is ready in WhatsApp — just press send there to deliver it. Nothing has been sent yet."
      );
    } else if (CONTACT_CONFIG.email) {
      window.location.href = `mailto:${CONTACT_CONFIG.email}?subject=${encodeURIComponent(
        `CORE REPUBLIC enquiry: ${topic}`
      )}&body=${encodeURIComponent(composed)}`;
      setHandoff(
        "Your email app should open with the message ready — press send there to deliver it."
      );
    } else {
      setHandoff(
        "Online inquiries are not connected yet — please call us instead and we will help right away."
      );
    }
  }

  const selectClass =
    "flex h-11 w-full rounded-lg border border-navy-100 bg-white px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500";

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="inquiry-name">Your name</Label>
          <Input
            id="inquiry-name"
            name="name"
            autoComplete="name"
            required
            className="mt-1"
            aria-invalid={Boolean(errors.name)}
          />
          {errors.name ? (
            <p role="alert" className="mt-1 text-sm text-red-700">{errors.name}</p>
          ) : null}
        </div>
        <div>
          <Label htmlFor="inquiry-email">Email address</Label>
          <Input
            id="inquiry-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            className="mt-1"
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email ? (
            <p role="alert" className="mt-1 text-sm text-red-700">{errors.email}</p>
          ) : null}
        </div>
      </div>
      <div>
        <Label htmlFor="inquiry-topic">Topic</Label>
        <select id="inquiry-topic" name="topic" className={`${selectClass} mt-1`}>
          <option>Book a free assessment &amp; diagnostic test</option>
          <option>General enquiry</option>
          <option>Fees &amp; programme details</option>
          <option>Academic Learning</option>
          <option>Technology Skills</option>
          <option>Professional Development</option>
          <option>Enrolment &amp; accounts</option>
        </select>
      </div>
      <div>
        <Label htmlFor="inquiry-message">Message</Label>
        <Textarea
          id="inquiry-message"
          name="message"
          rows={5}
          required
          className="mt-1"
          aria-invalid={Boolean(errors.message)}
          placeholder="How can we help?"
        />
        {errors.message ? (
          <p role="alert" className="mt-1 text-sm text-red-700">{errors.message}</p>
        ) : null}
      </div>
      <Button type="submit" variant="gold" size="lg">
        Send inquiry
      </Button>
      {handoff ? (
        <p
          role="status"
          className="rounded-lg border border-gold-200 bg-gold-50 px-4 py-3 text-sm text-ink/85"
        >
          {handoff}
        </p>
      ) : null}
    </form>
  );
}
