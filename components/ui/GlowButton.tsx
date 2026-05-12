"use client";

import { cn } from "@/lib/utils";
import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

type Props = Omit<HTMLMotionProps<"button">, "children"> & {
  variant?: "primary" | "ghost" | "outline";
  children?: ReactNode;
};

export function GlowButton({
  className,
  variant = "primary",
  children,
  ...props
}: Props) {
  const base =
    "relative inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B22222] disabled:opacity-50 disabled:pointer-events-none";

  const styles =
    variant === "primary"
      ? "bg-[#B22222] text-white shadow-[0_0_24px_rgba(178,34,34,0.35)] hover:shadow-[0_0_36px_rgba(178,34,34,0.55)]"
      : variant === "outline"
        ? "border border-white/15 bg-white/5 text-white hover:bg-white/10"
        : "text-white/90 hover:bg-white/5";

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={cn(base, styles, className)}
      {...props}
    >
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}
