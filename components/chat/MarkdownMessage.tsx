"use client";

import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Props = {
  content: string;
  className?: string;
};

export function MarkdownMessage({ content, className }: Props) {
  return (
    <div
      className={cn(
        "prose prose-invert max-w-none prose-headings:scroll-mt-24 prose-pre:bg-black/40 prose-pre:border prose-pre:border-white/10 prose-a:text-[#ff6b6b]",
        className
      )}
    >
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
    </div>
  );
}
