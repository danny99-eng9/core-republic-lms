"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getUserContext, homePathFor } from "@/lib/auth/session";
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "@/lib/validation/auth";

export interface FormState {
  error?: string;
  fieldErrors?: Record<string, string[]>;
  success?: string;
}

async function siteOrigin(): Promise<string> {
  const h = await headers();
  const origin = h.get("origin");
  if (origin) return origin;
  const host = h.get("host") ?? "localhost:3000";
  const proto = host.startsWith("localhost") ? "http" : "https";
  return `${proto}://${host}`;
}

function flatten(error: {
  flatten: () => { fieldErrors: Record<string, string[] | undefined> };
}): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(error.flatten().fieldErrors)) {
    if (v) out[k] = v;
  }
  return out;
}

export async function signUpAction(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = registerSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    learningCategory: formData.get("learningCategory"),
    learningInterests: formData.get("learningInterests") ?? "",
    academicBackground: formData.get("academicBackground") ?? "",
  });
  if (!parsed.success) {
    return { fieldErrors: flatten(parsed.error) };
  }

  const origin = await siteOrigin();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: `${origin}/auth/callback?next=/pending-approval`,
      data: {
        full_name: parsed.data.fullName,
        phone: parsed.data.phone,
        learning_category: parsed.data.learningCategory,
        learning_interests: parsed.data.learningInterests ?? "",
        academic_background: parsed.data.academicBackground ?? "",
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  // When email confirmation is enabled, Supabase returns a user with no
  // session and "identities" empty for already-registered addresses.
  if (data.user && data.user.identities && data.user.identities.length === 0) {
    return {
      error:
        "An account with this email already exists. Please log in or reset your password.",
    };
  }

  if (data.session) {
    redirect("/pending-approval");
  }

  return {
    success:
      "Account created. Please check your email and click the verification link, then sign in. Your account will also be reviewed by the CORE REPUBLIC team before your dashboard opens.",
  };
}

export async function signInAction(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { fieldErrors: flatten(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });
  if (error) {
    return {
      error:
        error.message === "Invalid login credentials"
          ? "Incorrect email or password. Please try again."
          : error.message,
    };
  }

  const ctx = await getUserContext();
  redirect(ctx ? homePathFor(ctx) : "/pending-approval");
}

export async function signOutAction(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/");
}

export async function forgotPasswordAction(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = forgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });
  if (!parsed.success) {
    return { fieldErrors: flatten(parsed.error) };
  }

  const origin = await siteOrigin();
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    { redirectTo: `${origin}/auth/callback?next=/reset-password` }
  );
  if (error) return { error: error.message };

  return {
    success:
      "If an account exists for that email, a password reset link has been sent. Please check your inbox.",
  };
}

export async function resetPasswordAction(
  _prev: FormState,
  formData: FormData
): Promise<FormState> {
  const parsed = resetPasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    return { fieldErrors: flatten(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
  });
  if (error) return { error: error.message };

  const ctx = await getUserContext();
  redirect(ctx ? homePathFor(ctx) : "/login");
}
