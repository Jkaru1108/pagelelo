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

/** Computes a printable grid using the selected card's real dimensions. */
export function gridFor(size: CardSizeOption): GridInfo {
  const usableW = A4.wmm - LAYOUT.margin * 2;
  const usableH = A4.hmm - LAYOUT.margin * 2;
  const cols = Math.max(
    1,
    Math.floor((usableW + LAYOUT.gap) / (size.wmm + LAYOUT.gap)),
  );
  const rows = Math.max(
    1,
    Math.floor((usableH + LAYOUT.gap) / (size.hmm + LAYOUT.gap)),
  );
  const cellW = size.wmm;
  const cellH = size.hmm;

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
