"use client";

import { motion } from "framer-motion";
import { useStore } from "@/lib/store";
import { EASE } from "@/lib/motion";
import { Blobs } from "@/components/ui/Blobs";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { ArrowRight, Sparkles } from "@/components/ui/Icons";

export function LandingScreen() {
  const setScreen = useStore((s) => s.setScreen);
  // A returning user who already reached the editor can resume their project.
  const canResume = useStore((s) => s.progress >= 3);

  return (
    <div className="relative h-full w-full overflow-hidden bg-canvas">
      <Blobs />

      <header className="absolute left-0 top-0 z-10 flex w-full items-center justify-between px-8 py-6">
        <Logo size={34} />
        <a
          href="#"
          onClick={(e) => e.preventDefault()}
          className="hidden text-sm font-medium text-slate-500 transition-colors hover:text-ink sm:block"
        >
          A premium tool for students &amp; pros
        </a>
      </header>

      <main className="relative z-[1] flex h-full flex-col items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/70 bg-white/60 px-4 py-1.5 text-[13px] font-medium text-slate-600 shadow-soft backdrop-blur-md"
        >
          <Sparkles className="text-[15px] text-brand-2" />
          Notes in. Beautiful printable cards out.
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05, ease: EASE }}
          className="max-w-3xl text-center text-5xl font-bold leading-[1.05] tracking-tight text-ink sm:text-6xl"
        >
          Turn your notes into{" "}
          <span className="text-gradient">printable cards</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12, ease: EASE }}
          className="mt-6 max-w-xl text-center text-lg leading-relaxed text-slate-500"
        >
          Create clean, structured, printable study cards instantly — design like
          Canva, organize like Notion, export in one click.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: EASE }}
          className="mt-10 flex flex-col items-center gap-3 sm:flex-row"
        >
          <Button
            size="lg"
            onClick={() => setScreen("size")}
            leftIcon={<Sparkles />}
            rightIcon={<ArrowRight />}
          >
            Start Creating
          </Button>
          {canResume && (
            <Button
              size="lg"
              variant="secondary"
              onClick={() => setScreen("editor")}
            >
              Resume Project
            </Button>
          )}
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.32 }}
          className="mt-5 text-[13px] text-slate-400"
        >
          No sign-up. Everything stays on your device.
        </motion.p>
      </main>
    </div>
  );
}
