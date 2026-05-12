"use client";

import { GlassPanel } from "@/components/ui/GlassPanel";
import { TOOL_META, type ToolId } from "@/lib/tools";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import { useMemo, useState } from "react";

type HistoryRow = {
  id: string;
  feature: ToolId;
  title: string | null;
  user_input: string | null;
  ai_response: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
};

type Props = {
  rows: HistoryRow[];
};

const FILTERS: Array<{ id: "all" | ToolId; label: string }> = [
  { id: "all", label: "All modules" },
  { id: "code-explainer", label: "Code Explainer" },
  { id: "viva-generator", label: "Viva Generator" },
  { id: "mcq-generator", label: "MCQ Generator" },
  { id: "pdf-summarizer", label: "PDF Summarizer" },
  { id: "assignment-helper", label: "Assignment Helper" },
  { id: "image-explainer", label: "Image Explainer" },
];

export function HistoryClient({ rows }: Props) {
  const [filter, setFilter] = useState<"all" | ToolId>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => rows.filter((r) => filter === "all" || r.feature === filter),
    [rows, filter]
  );

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={cn(
              "rounded-xl border px-3 py-1.5 text-xs transition",
              filter === f.id
                ? "border-[#B22222]/60 bg-[#B22222]/20 text-white"
                : "border-white/10 bg-white/[0.04] text-white/70 hover:border-[#B22222]/35 hover:text-white"
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {!filtered.length && (
        <GlassPanel className="p-8 text-center">
          <p className="text-sm text-white/65">No history found for this filter yet.</p>
        </GlassPanel>
      )}

      <div className="space-y-4">
        {filtered.map((row) => {
          const open = expandedId === row.id;
          const meta = TOOL_META[row.feature];
          const preview = (row.ai_response ?? row.title ?? "").slice(0, 160);
          return (
            <motion.div
              key={row.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <GlassPanel className="overflow-hidden">
                <button
                  type="button"
                  onClick={() => setExpandedId(open ? null : row.id)}
                  className="w-full px-5 py-4 text-left transition hover:bg-white/[0.03]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.2em] text-white/45">
                        {meta.title}
                      </p>
                      <p className="mt-1 text-sm text-white/80">
                        {preview || "No preview available"}
                      </p>
                    </div>
                    <p className="text-xs text-white/50">
                      {new Date(row.created_at).toLocaleString()}
                    </p>
                  </div>
                </button>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="border-t border-white/10"
                    >
                      <div className="space-y-4 px-5 py-4">
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-white/45">
                            Input
                          </p>
                          <p className="mt-2 whitespace-pre-wrap text-sm text-white/75">
                            {row.user_input || "No input stored."}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-white/45">
                            Output
                          </p>
                          <p className="mt-2 whitespace-pre-wrap text-sm text-white/75">
                            {row.ai_response || "No output stored."}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </GlassPanel>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}

