"use client";

import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GlowButton } from "../ui/GlowButton";

type Props = {
  email?: string | null;
};

export function AppNav({ email }: Props) {
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "sticky top-0 z-40 border-b border-white/10 bg-black/25 backdrop-blur-xl"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/dashboard" className="group flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl border border-[#B22222]/40 bg-[#B22222]/15 text-sm font-bold text-white shadow-[0_0_20px_rgba(178,34,34,0.35)]">
            CC
          </span>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-white">
              Campus Copilot
            </p>
            <p className="text-[11px] text-white/50">AI study workspace</p>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {email ? (
            <>
              <Link
                href="/history"
                className="hidden text-xs text-white/65 transition hover:text-white sm:block"
              >
                History
              </Link>
              <p className="hidden max-w-[200px] truncate text-xs text-white/60 sm:block">
                {email}
              </p>
              <GlowButton variant="outline" type="button" onClick={signOut}>
                Log out
              </GlowButton>
            </>
          ) : (
            <Link href="/login">
              <GlowButton variant="outline" type="button">
                Log in
              </GlowButton>
            </Link>
          )}
        </div>
      </div>
    </motion.header>
  );
}
