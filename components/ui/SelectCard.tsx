"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Check } from "./Icons";

export function SelectCard({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileHover={{ y: -5 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: "spring", stiffness: 360, damping: 24 }}
      className={cn(
        "relative rounded-[26px] p-[2px] text-left outline-none",
        "focus-visible:ring-2 focus-visible:ring-soft focus-visible:ring-offset-2",
        selected ? "shadow-glow" : "shadow-soft",
      )}
      style={{
        backgroundImage: selected
          ? "linear-gradient(130deg,#2563eb,#7c3aed)"
          : undefined,
      }}
    >
      <div
        className={cn(
          "relative h-full rounded-[24px] bg-white transition-colors",
          !selected && "ring-1 ring-slate-200/80",
          className,
        )}
      >
        {children}
      </div>
      <motion.span
        initial={false}
        animate={{
          scale: selected ? 1 : 0,
          opacity: selected ? 1 : 0,
        }}
        transition={{ type: "spring", stiffness: 500, damping: 24 }}
        className="absolute -left-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-brand-gradient text-white shadow-glow"
      >
        <Check className="text-[15px]" strokeWidth={3} />
      </motion.span>
    </motion.button>
  );
}
