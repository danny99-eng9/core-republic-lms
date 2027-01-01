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

/**
 * Origin used in email verification / password-reset links. Never trust the
 * raw Origin/Host headers (host-header poisoning can point reset links at an
 * attacker's domain): only our own production/preview hosts and localhost
 * are honoured, everything else falls back to the production origin.
 * Set NEXT_PUBLIC_SITE_URL when the custom domain goes live.
 */
async function siteOrigin(): Promise<string> {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  if (configured) return configured.replace(/\/$/, "");
  const h = await headers();
  const host = (h.get("host") ?? "").toLowerCase();
  if (
    host === "core-republic-lms.vercel.app" ||
    /^core-republic-lms[a-z0-9-]*\.vercel\.app$/.test(host)
  ) {
    return `https://${host}`;
  }
  if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) {
    return `http://${host}`;
  }
  return "https://core-republic-lms.vercel.app";
}

/** Honeypot: real users never fill the hidden "website" field; bots do. */
function isBotSubmission(formData: FormData): boolean {
  const trap = formData.get("website");
  return typeof trap === "string" && trap.trim().length > 0;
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
  if (isBotSubmission(formData)) {
    return { success: "Account created. Please check your email to verify." };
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
    // Generic message: raw provider errors can leak whether an account
    // exists or how the auth backend is configured.
    return {
      error:
        "We could not create your account just now. Please check your details and try again, or contact CORE REPUBLIC for help.",
    };
  }

  // Already-registered addresses return a user with no identities when email
  // confirmation is on. Answer exactly as for a fresh registration so this
  // form cannot be used to test whether an email has an account.
  if (data.user && data.user.identities && data.user.identities.length === 0) {
    return {
      success:
        "Account created. Please check your email and click the verification link, then sign in. Your account will also be reviewed by the CORE REPUBLIC team before your dashboard opens.",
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
    // One message for every failure (wrong password, unknown email,
    // unconfirmed email, rate limit) — no account enumeration.
    return {
      error:
        "Incorrect email or password, or your email is not verified yet. Please try again, or use Forgot password.",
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

  if (!isBotSubmission(formData)) {
    const origin = await siteOrigin();
    const supabase = await createClient();
    // Result deliberately ignored: the reply is identical whether or not
    // the account exists (and whether the provider rate-limited us).
    await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${origin}/auth/callback?next=/reset-password`,
    });
  }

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
  if (error) {
    return {
      error:
        "We could not update your password. The reset link may have expired — request a new one from Forgot password.",
    };
  }

  const ctx = await getUserContext();
  redirect(ctx ? homePathFor(ctx) : "/login");
}
