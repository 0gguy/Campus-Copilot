"use client";

import { createClient } from "@/lib/supabase/client";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { GlowButton } from "@/components/ui/GlowButton";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignupForm() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onSignup(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setLoading(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    setMessage("Check your email to confirm your account (if confirmation is enabled).");
    router.push("/dashboard");
    router.refresh();
  }

  async function onGoogle() {
    setMessage(null);
    setLoading(true);
    const supabase = createClient();
    const origin = window.location.origin;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${origin}/auth/callback?next=/dashboard` },
    });
    setLoading(false);
    if (error) setMessage(error.message);
  }

  return (
    <GlassPanel className="mx-auto max-w-md p-6 sm:p-8">
      <h1 className="text-2xl font-semibold text-white">Create your account</h1>
      <p className="mt-2 text-sm text-white/60">
        Start using Campus Copilot with secure Supabase authentication.
      </p>

      {message && (
        <p className="mt-4 rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-sm text-white/80">
          {message}
        </p>
      )}

      <form className="mt-6 space-y-4" onSubmit={onSignup}>
        <div>
          <label className="text-xs font-medium text-white/60">Full name</label>
          <input
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-white outline-none focus:border-[#B22222]/50"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-white/60">Email</label>
          <input
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-white outline-none focus:border-[#B22222]/50"
          />
        </div>
        <div>
          <label className="text-xs font-medium text-white/60">Password</label>
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-white outline-none focus:border-[#B22222]/50"
          />
          <p className="mt-1 text-[11px] text-white/45">
            Use at least 8 characters. Avoid reusing important passwords.
          </p>
        </div>
        <GlowButton type="submit" disabled={loading} className="w-full">
          {loading ? "Creating…" : "Sign up"}
        </GlowButton>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        <span className="text-[11px] uppercase tracking-[0.2em] text-white/40">
          or
        </span>
        <div className="h-px flex-1 bg-gradient-to-r from-transparent via-white/20 to-transparent" />
      </div>

      <GlowButton
        type="button"
        variant="outline"
        className="w-full"
        disabled={loading}
        onClick={onGoogle}
      >
        Continue with Google
      </GlowButton>

      <p className="mt-6 text-center text-sm text-white/55">
        Already have an account?{" "}
        <Link className="text-[#ffb4b4] hover:underline" href="/login">
          Sign in
        </Link>
      </p>
    </GlassPanel>
  );
}
