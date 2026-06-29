import type { CSSProperties, ReactNode } from "react";
import { A4 } from "@/lib/constants";
import { mmToPx } from "@/lib/utils";

export const SHEET_W = mmToPx(A4.wmm);
export const SHEET_H = mmToPx(A4.hmm);

/** The A4 paper surface, rendered at base scale (1mm = 96/25.4 px). */
export function Sheet({
  children,
  className,
  style,
  flat,
}: {
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
  flat?: boolean;
}) {
  return (
    <div
      className={className}
      style={{
        position: "relative",
        width: SHEET_W,
        height: SHEET_H,
        background: "#ffffff",
        boxShadow: flat
          ? "none"
          : "0 1px 1px rgba(15,23,42,0.04), 0 30px 60px -30px rgba(15,23,42,0.28)",
        overflow: "hidden",
        ...style,
      }}
    >
      {children}
    </div>
  );
}
