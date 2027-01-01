"use client";

import { useActionState } from "react";
import Link from "next/link";
import { registerSchema } from "@/lib/validation/auth";
import { signUpAction, type FormState } from "@/features/auth/actions";
import { LEARNING_CATEGORIES } from "@/lib/content";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { GoogleAuthButton } from "@/features/auth/google-button";

function FieldError({ errors, name }: { errors?: Record<string, string[]>; name: string }) {
  const message = errors?.[name]?.[0];
  if (!message) return null;
  return (
    <p role="alert" className="mt-1 text-sm text-red-700">
      {message}
    </p>
  );
}

const selectClass =
  "flex h-11 w-full rounded-lg border border-navy-100 bg-white px-3 py-2 text-sm text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500";

export function RegisterForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(
    signUpAction,
    {}
  );

  if (state.success) {
    return (
      <div className="rounded-xl border border-gold-300 bg-gold-50 px-5 py-6">
        <h2 className="font-semibold text-navy-900">Registration received</h2>
        <p className="mt-2 text-sm text-ink/80">{state.success}</p>
        <Button asChild className="mt-5">
          <Link href="/login">Go to login</Link>
        </Button>
      </div>
    );
  }

  // Keep the shared schema referenced so client and server never drift.
  void registerSchema;

  return (
    <div className="space-y-5">
      <GoogleAuthButton />
      <form action={action} className="space-y-5" noValidate>
        {/* Honeypot: hidden from people, filled by spam bots. */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {state.error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.error}
        </p>
      ) : null}

      <div>
        <Label htmlFor="fullName">Full name</Label>
        <Input id="fullName" name="fullName" autoComplete="name" required className="mt-1" />
        <FieldError errors={state.fieldErrors} name="fullName" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="email">Email address</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required className="mt-1" />
          <FieldError errors={state.fieldErrors} name="email" />
        </div>
        <div>
          <Label htmlFor="phone">Phone number</Label>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" required className="mt-1" />
          <FieldError errors={state.fieldErrors} name="phone" />
        </div>
      </div>

      <div>
        <Label htmlFor="password">Password</Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" required className="mt-1" />
        <p className="mt-1 text-xs text-ink/60">At least 10 characters — a short phrase works well.</p>
        <FieldError errors={state.fieldErrors} name="password" />
      </div>

      <div>
        <Label htmlFor="learningCategory">Learning category</Label>
        <select id="learningCategory" name="learningCategory" required className={`${selectClass} mt-1`} defaultValue="">
          <option value="" disabled>
            Select your category
          </option>
          {LEARNING_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
        <FieldError errors={state.fieldErrors} name="learningCategory" />
      </div>

      <div>
        <Label htmlFor="learningInterests">Learning interests (optional)</Label>
        <Textarea
          id="learningInterests"
          name="learningInterests"
          placeholder="e.g. Mathematics, Coding, Public Speaking"
          className="mt-1"
        />
        <FieldError errors={state.fieldErrors} name="learningInterests" />
      </div>

      <div>
        <Label htmlFor="academicBackground">Academic or professional background (optional)</Label>
        <Textarea
          id="academicBackground"
          name="academicBackground"
          placeholder="e.g. JSS 2 student; graduate seeking professional skills"
          className="mt-1"
        />
        <FieldError errors={state.fieldErrors} name="academicBackground" />
      </div>

      <p className="text-center text-xs text-ink/60">
        By registering, you agree to how we handle your data as described in
        our{" "}
        <Link href="/privacy" className="font-medium text-navy-800 underline">
          Privacy &amp; Data Protection
        </Link>{" "}
        page. Your data is protected and never sold.
      </p>
      <Button type="submit" variant="gold" size="lg" className="w-full" disabled={pending}>
        {pending ? "Creating your account…" : "Create account"}
      </Button>
      <p className="text-center text-sm text-ink/70">
        Already have an account?{" "}
        <Link href="/login" className="font-medium text-navy-800 underline">
          Log in
        </Link>
      </p>
      </form>
    </div>
  );
}
