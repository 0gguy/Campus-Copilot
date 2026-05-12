"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { MarkdownMessage } from "./MarkdownMessage";

type Props = {
  role: "user" | "assistant";
  content: string;
};

export function MessageBubble({ role, content }: Props) {
  const isUser = role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[min(720px,92%)] rounded-2xl border px-4 py-3 text-sm leading-relaxed shadow-lg",
          isUser
            ? "border-[#B22222]/35 bg-[#B22222]/15 text-white"
            : "border-white/10 bg-white/[0.06] text-white/95"
        )}
      >
        {isUser ? (
          <p className="whitespace-pre-wrap">{content}</p>
        ) : (
          <MarkdownMessage content={content} />
        )}
      </div>
    </motion.div>
  );
}
