import { A4 } from "./constants";
import type { CardSizeOption } from "./types";

/** Page margins + gap between cards, in millimetres. */
export const LAYOUT = { margin: 12, gap: 8 } as const;

export interface GridInfo {
  cols: number;
  rows: number;
  cellW: number;
  cellH: number;
  slotsPerPage: number;
  /** position (mm) of the nth slot on a page */
  slot: (index: number) => { x: number; y: number };
}

/**
 * Computes a tidy grid for a given card size that fills the A4 usable width
 * without ever upscaling a card beyond its natural width. Cards preserve their
 * aspect ratio, so the layout always looks balanced (matches the reference UI).
 */
export function gridFor(size: CardSizeOption): GridInfo {
  const usableW = A4.wmm - LAYOUT.margin * 2;
  const usableH = A4.hmm - LAYOUT.margin * 2;
  const aspect = size.wmm / size.hmm;

  let cols = 4;
  for (const c of [1, 2, 3, 4]) {
    const w = (usableW - (c - 1) * LAYOUT.gap) / c;
    if (w <= size.wmm) {
      cols = c;
      break;
    }
  }

  const cellW = (usableW - (cols - 1) * LAYOUT.gap) / cols;
  const cellH = cellW / aspect;
  const rows = Math.max(
    1,
    Math.floor((usableH + LAYOUT.gap) / (cellH + LAYOUT.gap)),
  );

  return {
    cols,
    rows,
    cellW,
    cellH,
    slotsPerPage: cols * rows,
    slot: (index: number) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      return {
        x: LAYOUT.margin + col * (cellW + LAYOUT.gap),
        y: LAYOUT.margin + row * (cellH + LAYOUT.gap),
      };
    },
  };
}
