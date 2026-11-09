"use client";

import { motion } from "framer-motion";
import { THEMES, THEME_STYLES } from "@/lib/constants";
import { useStore } from "@/lib/store";
import { riseItem, stagger } from "@/lib/motion";
import type { ThemeId } from "@/lib/types";
import { Blobs } from "@/components/ui/Blobs";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { SelectCard } from "@/components/ui/SelectCard";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "@/components/ui/Icons";

function lineBg(color: string, gap = 11) {
  return `repeating-linear-gradient(to bottom, transparent 0, transparent ${
    gap - 1
  }px, ${color} ${gap - 1}px, ${color} ${gap}px)`;
}

function ThemePreview({ id }: { id: ThemeId }) {
  const t = THEME_STYLES[id];
  const base = "relative h-[118px] w-full overflow-hidden rounded-2xl";

  if (id === "flashcard") {
    return (
      <div
        className={base}
        style={{ background: "#fff", border: `2.5px solid ${t.border}` }}
      >
        <div className="absolute inset-x-5 top-5 h-2 rounded-full bg-slate-200/80" />
        <div className="absolute inset-x-5 top-9 h-px bg-slate-200/70" />
        <div className="absolute inset-x-5 top-[52px] h-px bg-slate-200/70" />
      </div>
    );
  }

  if (id === "cue") {
    return (
      <div className={base} style={{ background: "#fff", border: `1px solid ${t.border}` }}>
        <span className="absolute left-4 top-3 rounded-md bg-soft/20 px-2 py-0.5 text-[10px] font-semibold text-brand-2">
          Cue
        </span>
        <div className="absolute inset-x-4 top-9 h-px bg-slate-200" />
        <div
          className="absolute inset-x-4 bottom-4 top-[46px]"
          style={{ backgroundImage: lineBg(t.line) }}
        />
      </div>
    );
  }

  if (id === "reminder") {
    return (
      <div
        className={base}
        style={{ background: t.surfaceCss ?? t.surface, border: `1px solid ${t.border}` }}
      >
        <svg
          className="absolute left-4 top-3"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="#7C3AED"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0" />
        </svg>
        <div className="absolute left-3 top-3 h-[88px] w-[3px] rounded bg-brand-gradient" />
        <div
          className="absolute inset-x-5 bottom-4 top-9"
          style={{ backgroundImage: lineBg(t.line) }}
        />
      </div>
    );
  }

  const surface = t.surfaceCss ?? t.surface;
  const lines = lineBg(t.line);
  const grid =
    t.pattern === "grid"
      ? `, repeating-linear-gradient(to right, transparent 0, transparent 10px, ${t.line} 10px, ${t.line} 11px)`
      : "";

  return (
    <div className={base} style={{ background: surface, border: `1px solid ${t.border}` }}>
      {t.marginRule && (
        <div className="absolute bottom-4 left-7 top-4 w-px bg-[rgba(124,58,237,0.4)]" />
      )}
      <div
        className="absolute inset-x-5 bottom-4 top-5"
        style={{ backgroundImage: lines + grid }}
      />
    </div>
  );
}

function Step({
  n,
  label,
  state,
}: {
  n: number;
  label: string;
  state: "done" | "active" | "todo";
}) {
  const filled = state !== "todo";
  return (
    <div className="flex items-center gap-2">
      <span
        className={
          "grid h-7 w-7 place-items-center rounded-full text-xs font-semibold " +
          (filled
            ? "bg-brand-gradient text-white shadow-glow"
            : "bg-slate-200 text-slate-500")
        }
      >
        {state === "done" ? <Check className="text-[14px]" strokeWidth={3} /> : n}
      </span>
      <span
        className={
          "text-sm font-medium " + (filled ? "text-ink" : "text-slate-400")
        }
      >
        {label}
      </span>
    </div>
  );
}

export function ThemeScreen() {
  const themeId = useStore((s) => s.themeId);
  const setTheme = useStore((s) => s.setTheme);
  const setScreen = useStore((s) => s.setScreen);

  return (
    <div className="relative h-full w-full overflow-hidden bg-canvas">
      <Blobs />

      <div className="absolute left-3 top-3 z-10 sm:left-6 sm:top-6">
        <Button variant="secondary" size="sm" onClick={() => setScreen("size")} leftIcon={<ArrowLeft />}>
          Back
        </Button>
      </div>

      <div className="soft-scroll relative z-[1] h-full overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-5xl flex-col items-center px-6 py-10">
          <motion.div
            variants={stagger}
            initial="initial"
            animate="animate"
            className="flex w-full flex-col items-center"
          >
            <motion.div variants={riseItem} className="flex flex-col items-center">
              <Logo size={38} />
            </motion.div>

            <motion.div variants={riseItem} className="mt-6">
              <div className="flex items-center gap-4 rounded-full border border-white/70 bg-white/60 px-5 py-2 shadow-soft backdrop-blur-md">
                <Step n={1} label="Choose Size" state="done" />
                <span className="hidden h-px w-10 bg-slate-300 sm:block" />
                <Step n={2} label="Choose Theme" state="active" />
              </div>
            </motion.div>

            <motion.h1
              variants={riseItem}
              className="mt-7 text-center text-4xl font-bold tracking-tight text-ink sm:text-5xl"
            >
              Choose your <span className="text-gradient">theme</span>
            </motion.h1>
            <motion.p
              variants={riseItem}
              className="mt-3 text-center text-base text-slate-500"
            >
              Pick a style that fits your notes best.
            </motion.p>

            <motion.div
              variants={riseItem}
              className="mt-9 grid w-full grid-cols-2 gap-4 sm:grid-cols-4"
            >
              {THEMES.map((theme) => (
                <SelectCard
                  key={theme.id}
                  selected={themeId === theme.id}
                  onClick={() => setTheme(theme.id)}
                >
                  <div className="flex flex-col gap-3 p-3">
                    <ThemePreview id={theme.id} />
                    <div className="px-1 pb-1">
                      <div className="text-sm font-semibold text-ink">
                        {theme.label}
                      </div>
                      <div className="mt-0.5 text-xs leading-snug text-slate-500">
                        {theme.desc}
                      </div>
                    </div>
                  </div>
                </SelectCard>
              ))}
            </motion.div>

            <motion.div
              variants={riseItem}
              className="mt-12 flex flex-col items-center gap-3"
            >
              <Button
                size="lg"
                onClick={() => setScreen("editor")}
                leftIcon={<Sparkles />}
                rightIcon={<ArrowRight />}
                className="min-w-[320px]"
              >
                Next: Customize Layout
              </Button>
              <p className="text-[13px] text-slate-400">
                You can customize everything in the editor.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
