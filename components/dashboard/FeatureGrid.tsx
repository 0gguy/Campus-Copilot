"use client";

import { TOOL_META, type ToolId } from "@/lib/tools";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import Link from "next/link";
import { GlassPanel } from "../ui/GlassPanel";

const ORDER: ToolId[] = [
  "code-explainer",
  "viva-generator",
  "pdf-summarizer",
  "mcq-generator",
  "assignment-helper",
  "image-explainer",
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
};

const item = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0 },
};

export function FeatureGrid() {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
    >
      {ORDER.map((id, idx) => {
        const meta = TOOL_META[id];
        return (
          <motion.div key={id} variants={item}>
            <Link href={`/workspace/${id}`} className="group block h-full">
              <GlassPanel
                className={cn(
                  "relative h-full overflow-hidden p-5 transition",
                  "hover:border-[#B22222]/35 hover:bg-white/[0.07]",
                  "hover:shadow-[0_0_40px_rgba(178,34,34,0.18)]"
                )}
              >
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 opacity-0 transition group-hover:opacity-100"
                  style={{
                    background:
                      "radial-gradient(500px 200px at 20% 0%, rgba(178,34,34,0.18), transparent 60%)",
                  }}
                />
                <div className="relative flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/45">
                      Module {String(idx + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-2 text-lg font-semibold text-white">
                      {meta.title}
                    </h3>
                    <p className="mt-2 text-sm text-white/65">{meta.description}</p>
                  </div>
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-white/10 bg-white/[0.04] text-lg text-[#ffb4b4] shadow-inner">
                    {meta.icon}
                  </span>
                </div>
                <div className="relative mt-5 h-px w-full bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                <p className="relative mt-4 text-xs text-[#B22222]/90">
                  Open workspace
                </p>
              </GlassPanel>
            </Link>
          </motion.div>
        );
      })}
    </motion.div>
  );
}
