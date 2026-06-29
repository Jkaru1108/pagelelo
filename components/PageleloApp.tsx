"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { SCREEN_ORDER, screenTransition, screenVariants } from "@/lib/motion";
import type { ScreenId } from "@/lib/types";
import { Logo } from "@/components/ui/Logo";
import { LandingScreen } from "@/components/screens/LandingScreen";
import { SizeScreen } from "@/components/screens/SizeScreen";
import { ThemeScreen } from "@/components/screens/ThemeScreen";
import { EditorScreen } from "@/components/screens/EditorScreen";
import { ExportScreen } from "@/components/screens/ExportScreen";

function renderScreen(screen: ScreenId) {
  switch (screen) {
    case "landing":
      return <LandingScreen />;
    case "size":
      return <SizeScreen />;
    case "theme":
      return <ThemeScreen />;
    case "editor":
      return <EditorScreen />;
    case "export":
      return <ExportScreen />;
  }
}

function Splash() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-canvas">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
        >
          <Logo size={44} />
        </motion.div>
      </motion.div>
    </div>
  );
}

export function PageleloApp() {
  const [ready, setReady] = useState(false);
  const screen = useStore((s) => s.screen);

  useEffect(() => {
    let active = true;
    Promise.resolve(useStore.persist.rehydrate()).finally(() => {
      if (active) setReady(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const idx = SCREEN_ORDER.indexOf(screen);
  const prevIdxRef = useRef(idx);
  const [direction, setDirection] = useState(1);
  useEffect(() => {
    const prev = prevIdxRef.current;
    if (idx !== prev) {
      setDirection(idx >= prev ? 1 : -1);
      prevIdxRef.current = idx;
    }
  }, [idx]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      {!ready ? (
        <Splash />
      ) : (
        <AnimatePresence mode="wait" custom={direction} initial={false}>
          <motion.div
            key={screen}
            custom={direction}
            variants={screenVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={screenTransition}
            className="absolute inset-0"
          >
            {renderScreen(screen)}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
