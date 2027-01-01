"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  forgotPasswordAction,
  resetPasswordAction,
  type FormState,
} from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(
    forgotPasswordAction,
    {}
  );

  if (state.success) {
    return (
      <div className="rounded-xl border border-gold-300 bg-gold-50 px-5 py-6">
        <h2 className="font-semibold text-navy-900">Check your email</h2>
        <p className="mt-2 text-sm text-ink/80">{state.success}</p>
        <Button asChild className="mt-5">
          <Link href="/login">Back to login</Link>
        </Button>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-5" noValidate>
        {/* Honeypot: hidden from people, filled by spam bots. */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      {state.error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.error}
        </p>
      ) : null}
      <div>
        <Label htmlFor="email">Email address</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required className="mt-1" />
        {state.fieldErrors?.email ? (
          <p role="alert" className="mt-1 text-sm text-red-700">{state.fieldErrors.email[0]}</p>
        ) : null}
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}

export function ResetPasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(
    resetPasswordAction,
    {}
  );

  return (
    <form action={action} className="space-y-5" noValidate>
      {state.error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.error}
        </p>
      ) : null}
      <div>
        <Label htmlFor="password">New password</Label>
        <PasswordInput id="password" name="password" autoComplete="new-password" required className="mt-1" />
        {state.fieldErrors?.password ? (
          <p role="alert" className="mt-1 text-sm text-red-700">{state.fieldErrors.password[0]}</p>
        ) : null}
      </div>
      <div>
        <Label htmlFor="confirmPassword">Confirm new password</Label>
        <PasswordInput id="confirmPassword" name="confirmPassword" autoComplete="new-password" required className="mt-1" />
        {state.fieldErrors?.confirmPassword ? (
          <p role="alert" className="mt-1 text-sm text-red-700">{state.fieldErrors.confirmPassword[0]}</p>
        ) : null}
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Saving…" : "Set new password"}
      </Button>
    </form>
  );
}
