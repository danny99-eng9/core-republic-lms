"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.1 1.1-.8 2.7-2.4 3.8l3.7 2.9c2.3-2.1 3.7-5.1 3.7-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.7-2.9c-1 .7-2.4 1.2-4.2 1.2-3.2 0-5.9-2.1-6.8-5l-3.9 3C3.3 21.3 7.3 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.2 14.4c-.2-.7-.4-1.5-.4-2.4s.1-1.7.4-2.4l-3.9-3C.5 8.2 0 10 0 12s.5 3.8 1.3 5.4l3.9-3z"
      />
      <path
        fill="#EA4335"
        d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0 7.3 0 3.3 2.7 1.3 6.6l3.9 3c.9-2.8 3.6-4.9 6.8-4.9z"
      />
    </svg>
  );
}

/**
 * "Continue with Google" — Supabase OAuth. New Google users go through the
 * same provisioning as email sign-ups: learner role + pending approval.
 * Requires the Google provider enabled in Supabase (Authentication →
 * Providers) with a Google Cloud OAuth client.
 */
export function GoogleAuthButton() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function signInWithGoogle() {
    setPending(true);
    setError(null);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    if (error) {
      setError("Google sign-in could not start. Please try again.");
      setPending(false);
    }
    // On success the browser leaves for Google; nothing more to do here.
  }

  return (
    <div className="space-y-5">
      <Button
        type="button"
        size="lg"
        variant="outline"
        className="w-full gap-3"
        disabled={pending}
        onClick={signInWithGoogle}
      >
        <GoogleMark />
        {pending ? "Opening Google…" : "Continue with Google"}
      </Button>
      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </p>
      ) : null}
      <div className="flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-navy-100" />
        <span className="text-xs font-medium uppercase tracking-wide text-ink/60">
          or with email
        </span>
        <span className="h-px flex-1 bg-navy-100" />
      </div>
    </div>
  );
}
