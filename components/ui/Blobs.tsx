"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

/**
 * Ambient onboarding background: soft floating gradient blobs + a few glassy
 * rounded squares and sparkles. Purely decorative, palette-locked.
 */
export function Blobs({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        className,
      )}
      aria-hidden="true"
    >
      {/* gradient glow blobs */}
      <motion.div
        className="absolute -left-32 top-1/3 h-[520px] w-[520px] rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(circle at 30% 30%, rgba(37,99,235,0.22), transparent 70%)",
        }}
        animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-32 top-10 h-[560px] w-[560px] rounded-full blur-[130px]"
        style={{
          background:
            "radial-gradient(circle at 60% 40%, rgba(124,58,237,0.20), transparent 70%)",
        }}
        animate={{ x: [0, -30, 20, 0], y: [0, 30, -20, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[-160px] left-1/2 h-[460px] w-[760px] -translate-x-1/2 rounded-full blur-[120px]"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(165,180,252,0.20), transparent 70%)",
        }}
        animate={{ y: [0, -24, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* floating glass squares */}
      {GLASS_SQUARES.map((s, i) => (
        <motion.div
          key={i}
          className="absolute rounded-[28%] border border-white/60 bg-white/40 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.18)] backdrop-blur-md"
          style={{ left: s.left, top: s.top, width: s.size, height: s.size }}
          animate={{ y: [0, s.drift, 0], rotate: [0, s.rotate, 0] }}
          transition={{
            duration: s.duration,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.4,
          }}
        />
      ))}

      {/* sparkles */}
      {SPARKLES.map((s, i) => (
        <motion.div
          key={`sp-${i}`}
          className="absolute"
          style={{ left: s.left, top: s.top }}
          animate={{ opacity: [0.2, 0.9, 0.2], scale: [0.8, 1.1, 0.8] }}
          transition={{
            duration: s.duration,
            repeat: Infinity,
            ease: "easeInOut",
            delay: i * 0.5,
          }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2l2.2 6.2L20 10l-5.8 1.8L12 18l-2.2-6.2L4 10l5.8-1.8L12 2Z"
              fill="#7C3AED"
              opacity="0.55"
            />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

const GLASS_SQUARES = [
  { left: "6%", top: "16%", size: 88, drift: 22, rotate: 8, duration: 14 },
  { left: "85%", top: "20%", size: 104, drift: -26, rotate: -10, duration: 17 },
  { left: "10%", top: "70%", size: 72, drift: 18, rotate: 12, duration: 15 },
  { left: "88%", top: "72%", size: 84, drift: -20, rotate: -8, duration: 19 },
  { left: "78%", top: "48%", size: 56, drift: 16, rotate: 14, duration: 13 },
];

const SPARKLES = [
  { left: "18%", top: "30%", duration: 4 },
  { left: "82%", top: "38%", duration: 5 },
  { left: "30%", top: "78%", duration: 4.5 },
  { left: "70%", top: "16%", duration: 5.5 },
];
