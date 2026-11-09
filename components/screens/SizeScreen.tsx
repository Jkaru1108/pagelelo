"use client";

import { motion } from "framer-motion";
import { CARD_SIZES } from "@/lib/constants";
import { useStore } from "@/lib/store";
import { riseItem, stagger } from "@/lib/motion";
import { Blobs } from "@/components/ui/Blobs";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { SelectCard } from "@/components/ui/SelectCard";
import { ArrowRight, Sparkles } from "@/components/ui/Icons";

function SizePreview({ aspect }: { aspect: number }) {
  const maxW = 116;
  const maxH = 78;
  let w = maxW;
  let h = maxW / aspect;
  if (h > maxH) {
    h = maxH;
    w = maxH * aspect;
  }
  return (
    <div className="flex h-[88px] items-center justify-center">
      <div
        className="rounded-lg border-2 border-dashed border-soft/80 bg-soft/5"
        style={{ width: w, height: h }}
      />
    </div>
  );
}

export function SizeScreen() {
  const sizeId = useStore((s) => s.sizeId);
  const setSize = useStore((s) => s.setSize);
  const setScreen = useStore((s) => s.setScreen);

  return (
    <div className="relative h-full w-full overflow-hidden bg-canvas">
      <Blobs />

      <div className="soft-scroll relative z-[1] h-full overflow-y-auto">
        <div className="mx-auto flex min-h-full max-w-5xl flex-col items-center px-6 py-10">
          <motion.div
            variants={stagger}
            initial="initial"
            animate="animate"
            className="flex w-full flex-col items-center"
          >
            <motion.div variants={riseItem} className="flex flex-col items-center">
              <Logo size={40} />
              <p className="mt-2 text-sm text-slate-500">
                Turn your notes into{" "}
                <span className="font-semibold text-gradient">
                  printable cards.
                </span>
              </p>
            </motion.div>

            <motion.h1
              variants={riseItem}
              className="mt-8 text-center text-4xl font-bold tracking-tight text-ink sm:text-5xl"
            >
              Choose your <span className="text-gradient">card size</span>
            </motion.h1>
            <motion.p
              variants={riseItem}
              className="mt-3 text-center text-base text-slate-500"
            >
              Select a size to begin creating printable cards.
            </motion.p>

            <motion.div
              variants={riseItem}
              className="mt-10 flex flex-wrap justify-center gap-5"
            >
              {CARD_SIZES.map((size) => (
                <SelectCard
                  key={size.id}
                  selected={sizeId === size.id}
                  onClick={() => setSize(size.id)}
                  className="w-full max-w-[224px]"
                >
                  <div className="flex flex-col gap-2 px-6 py-6">
                    <SizePreview aspect={size.wmm / size.hmm} />
                    <div>
                      <div className="text-lg font-semibold text-ink">
                        {size.label}
                      </div>
                      <div className="text-sm text-slate-500">{size.sub}</div>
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
                onClick={() => setScreen("theme")}
                leftIcon={<Sparkles />}
                rightIcon={<ArrowRight />}
                className="w-full max-w-[320px]"
              >
                Next: Choose Theme
              </Button>
              <p className="text-[13px] text-slate-400">
                You can change this later anytime.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
