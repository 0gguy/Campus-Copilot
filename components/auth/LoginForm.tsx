"use client";

import { createClient } from "@/lib/supabase/client";
import { GlassPanel } from "@/components/ui/GlassPanel";
import { GlowButton } from "@/components/ui/GlowButton";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

export function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextParam = params.get("next");
  const safeNext =
    nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")
      ? nextParam
      : "/dashboard";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const authError = params.get("error");

  async function onEmailLogin(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    router.push(safeNext);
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
      <h1 className="text-2xl font-semibold text-white">Welcome back</h1>
      <p className="mt-2 text-sm text-white/60">
        Sign in to open your Campus Copilot dashboard.
      </p>

      {(authError || message) && (
        <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-100">
          {message ?? "Google sign-in failed. Enable the provider in Supabase."}
        </p>
      )}

      <form className="mt-6 space-y-4" onSubmit={onEmailLogin}>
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
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/10 bg-black/35 px-3 py-2 text-sm text-white outline-none focus:border-[#B22222]/50"
          />
        </div>
        <GlowButton type="submit" disabled={loading} className="w-full">
          {loading ? "Signing in…" : "Sign in"}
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
        New here?{" "}
        <Link className="text-[#ffb4b4] hover:underline" href="/signup">
          Create an account
        </Link>
      </p>
    </GlassPanel>
  );
}
