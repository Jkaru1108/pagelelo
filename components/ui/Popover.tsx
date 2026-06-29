"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Popover({
  trigger,
  children,
  align = "left",
  panelClassName,
}: {
  trigger: (open: boolean) => ReactNode;
  children: (close: () => void) => ReactNode;
  align?: "left" | "right" | "center";
  panelClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center"
      >
        {trigger(open)}
      </button>
      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={close} />
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "absolute z-50 mt-2 min-w-[180px] rounded-2xl border border-slate-200 bg-white/90 p-1.5 shadow-float backdrop-blur-xl",
                align === "right" && "right-0",
                align === "left" && "left-0",
                align === "center" && "left-1/2 -translate-x-1/2",
                panelClassName,
              )}
            >
              {children(close)}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
