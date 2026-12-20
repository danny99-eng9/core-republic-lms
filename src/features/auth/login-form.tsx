"use client";

import { useActionState } from "react";
import Link from "next/link";
import { signInAction, type FormState } from "@/features/auth/actions";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import { GoogleAuthButton } from "@/features/auth/google-button";

export function LoginForm({ initialError }: { initialError?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(
    signInAction,
    {}
  );
  const error = state.error ?? initialError;

  return (
    <div className="space-y-5">
      <GoogleAuthButton />
      <form action={action} className="space-y-5" noValidate>
      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      ) : null}
      <div>
        <Label htmlFor="email">Email address</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required className="mt-1" />
        {state.fieldErrors?.email ? (
          <p role="alert" className="mt-1 text-sm text-red-700">{state.fieldErrors.email[0]}</p>
        ) : null}
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <PasswordInput id="password" name="password" autoComplete="current-password" required className="mt-1" />
        {state.fieldErrors?.password ? (
          <p role="alert" className="mt-1 text-sm text-red-700">{state.fieldErrors.password[0]}</p>
        ) : null}
      </div>
      <Button type="submit" size="lg" className="w-full" disabled={pending}>
        {pending ? "Signing you in…" : "Log in"}
      </Button>
      <div className="flex items-center justify-between text-sm">
        <Link href="/forgot-password" className="font-medium text-navy-800 underline">
          Forgot your password?
        </Link>
        <Link href="/register" className="font-medium text-navy-800 underline">
          Create an account
        </Link>
      </div>
      </form>
    </div>
  );
}
