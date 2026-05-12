"use client";

import { GlassPanel } from "@/components/ui/GlassPanel";
import { GlowButton } from "@/components/ui/GlowButton";
import { motion } from "framer-motion";
import Link from "next/link";

export function LandingHero() {
  return (
    <main className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 opacity-60">
        <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#B22222]/25 blur-3xl" />
        <div className="absolute right-0 top-40 h-96 w-96 rounded-full bg-white/5 blur-3xl" />
      </div>

      <div className="relative mx-auto flex max-w-6xl flex-col gap-16 px-4 pb-24 pt-16 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-10 lg:pt-24">
        <motion.div
          className="max-w-xl"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-[#ffb4b4]/90">
            Campus Copilot
          </p>
          <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight text-white sm:text-5xl">
            Your premium AI study partner for university life.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-white/65">
            Explain code, generate vivas and MCQs, summarize PDFs, decode screenshots,
            and plan assignments — powered by Gemini, organized in one calm workspace.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/signup">
              <GlowButton type="button">Get started</GlowButton>
            </Link>
            <Link href="/login">
              <GlowButton type="button" variant="outline">
                I already have an account
              </GlowButton>
            </Link>
          </div>
          <p className="mt-6 text-xs text-white/45">
            Built with Next.js, Supabase, and Google Gemini. You control your keys and
            data in your own Supabase project.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
          className="w-full max-w-md"
        >
          <GlassPanel className="relative p-6 sm:p-8">
            <p className="text-sm font-medium text-white">Inside the dashboard</p>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li className="flex gap-3">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#B22222]" />
                Glassmorphic tools for every study workflow
              </li>
              <li className="flex gap-3">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#B22222]" />
                Markdown answers with calm motion and focus
              </li>
              <li className="flex gap-3">
                <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#B22222]" />
                Secure auth and saved session history in Supabase
              </li>
            </ul>
            <div className="mt-6 rounded-xl border border-[#B22222]/25 bg-[#B22222]/10 px-4 py-3 text-xs text-white/70">
              Tip: after deploying, add the same environment variables in Vercel so
              production matches your local machine.
            </div>
          </GlassPanel>
        </motion.div>
      </div>
    </main>
  );
}
