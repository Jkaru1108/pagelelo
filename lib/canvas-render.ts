import { A4 } from "./constants";
import { LAYOUT } from "./layout";
import { THEME_STYLES, type ThemeStyle } from "./constants";
import type { Card, PageData, ThemeId } from "./types";

const BASE_PX_PER_MM = 96 / 25.4;

function canvasFontFamily(stack: string): string {
  if (/Georgia|Times/.test(stack)) return 'Georgia, "Times New Roman", serif';
  if (/monospace|Menlo|Consolas|SFMono/.test(stack))
    return "ui-monospace, Menlo, Consolas, monospace";
  if (/Rounded/.test(stack))
    return '"SF Pro Rounded", system-ui, sans-serif';
  return 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const out: string[] = [];
  for (const raw of text.split("\n")) {
    const words = raw.split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      out.push("");
      continue;
    }
    let line = "";
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        out.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

function drawCard(
  ctx: CanvasRenderingContext2D,
  card: Card,
  theme: ThemeStyle,
  ppm: number,
  scale: number,
) {
  const x = card.x * ppm;
  const y = card.y * ppm;
  const w = card.w * ppm;
  const h = card.h * ppm;
  const pad = 5 * ppm;
  const radius = 3 * ppm;
  const family = canvasFontFamily(card.style.fontFamily);

  ctx.save();

  // surface
  roundRect(ctx, x, y, w, h, radius);
  ctx.fillStyle = theme.surface;
  ctx.fill();

  // clip content
  ctx.save();
  roundRect(ctx, x, y, w, h, radius);
  ctx.clip();

  // left accent (reminder) / margin rule (lined)
  if (theme.marker) {
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, "#2563eb");
    g.addColorStop(1, "#7c3aed");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, 3 * ppm, h);
  }
  const contentLeft = x + pad + (theme.marker ? 3 * ppm : 0);

  // title
  const titlePx = (card.style.fontSize + 1) * scale;
  ctx.textBaseline = "alphabetic";
  ctx.font = `${card.style.bold ? 700 : 600} ${titlePx}px ${family}`;
  const titleText = card.title || "Untitled";
  const titleW = Math.min(ctx.measureText(titleText).width, w - pad * 2);
  const titleY = y + pad + titlePx;
  if (theme.titleMode === "gradient") {
    const g = ctx.createLinearGradient(contentLeft, 0, contentLeft + titleW, 0);
    g.addColorStop(0, "#2563eb");
    g.addColorStop(1, "#7c3aed");
    ctx.fillStyle = g;
  } else {
    ctx.fillStyle = theme.titleMode;
  }
  ctx.fillText(titleText, contentLeft, titleY, w - pad * 2);

  // header divider (cue)
  if (theme.header) {
    ctx.strokeStyle = theme.border;
    ctx.lineWidth = Math.max(1, 0.4 * ppm);
    ctx.beginPath();
    ctx.moveTo(x + pad, titleY + pad * 0.6);
    ctx.lineTo(x + w - pad, titleY + pad * 0.6);
    ctx.stroke();
  }

  // emoji illustration (top-right)
  const emojiSize = Math.min(h * 0.42, w * 0.32);
  const emojiCx = x + w - pad - emojiSize / 2;
  const emojiCy = y + h * 0.42;
  if (card.emoji) {
    ctx.font = `${emojiSize}px ${family}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(card.emoji, emojiCx, emojiCy);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
  }
  const emojiLeft = x + w - pad - emojiSize;
  const emojiTop = emojiCy - emojiSize / 2;
  const emojiBottom = emojiCy + emojiSize / 2;

  // ruled lines / grid
  const bodyTop = titleY + pad * 1.1 + (theme.header ? pad * 0.6 : 0);
  const bodyBottom = y + h - pad;
  const lineGap = card.style.fontSize * card.style.lineHeight * scale;
  if (theme.pattern !== "none" && lineGap > 4) {
    ctx.strokeStyle = theme.line;
    ctx.lineWidth = Math.max(1, 0.35 * ppm);
    for (let ly = bodyTop + lineGap; ly < bodyBottom; ly += lineGap) {
      const overlapsEmoji =
        card.emoji && ly > emojiTop && ly < emojiBottom;
      const lineRight = overlapsEmoji ? emojiLeft - 2 * ppm : x + w - pad;
      ctx.beginPath();
      ctx.moveTo(x + pad, ly);
      ctx.lineTo(lineRight, ly);
      ctx.stroke();
    }
    if (theme.pattern === "grid") {
      for (let lx = x + pad + lineGap; lx < x + w - pad; lx += lineGap) {
        ctx.beginPath();
        ctx.moveTo(lx, bodyTop);
        ctx.lineTo(lx, bodyBottom);
        ctx.stroke();
      }
    }
  }

  if (theme.marginRule) {
    ctx.strokeStyle = "rgba(124,58,237,0.35)";
    ctx.lineWidth = Math.max(1, 0.4 * ppm);
    ctx.beginPath();
    ctx.moveTo(x + pad * 1.6, y + pad);
    ctx.lineTo(x + pad * 1.6, y + h - pad);
    ctx.stroke();
  }

  // body text
  if (card.body.trim()) {
    const bodyPx = card.style.fontSize * scale;
    ctx.font = `${card.style.italic ? "italic " : ""}${
      card.style.bold ? 600 : 400
    } ${bodyPx}px ${family}`;
    ctx.fillStyle = card.style.color ?? theme.text;
    const maxW = w - pad * 2;
    const lines = wrapText(ctx, card.body, maxW);
    let ly = bodyTop + lineGap;
    for (const line of lines) {
      if (ly > bodyBottom) break;
      let tx = x + pad;
      if (card.style.align === "center") {
        tx = x + w / 2 - ctx.measureText(line).width / 2;
      } else if (card.style.align === "right") {
        tx = x + w - pad - ctx.measureText(line).width;
      }
      ctx.fillText(line, tx, ly - lineGap * 0.18);
      ly += lineGap;
    }
  }

  ctx.restore();

  // border
  roundRect(ctx, x, y, w, h, radius);
  ctx.strokeStyle = theme.border;
  ctx.lineWidth = Math.max(1, theme.borderWidth * ppm * 0.5);
  ctx.stroke();

  ctx.restore();
}

export function renderPageToCanvas(
  page: PageData,
  themeId: ThemeId,
  scale = 3,
): HTMLCanvasElement {
  const theme = THEME_STYLES[themeId];
  const ppm = BASE_PX_PER_MM * scale;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(A4.wmm * ppm);
  canvas.height = Math.round(A4.hmm * ppm);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  // page background (paper is always white; margins area subtle)
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (const card of page.cards) {
    drawCard(ctx, card, theme, ppm, scale);
  }

  // faint trim line in margin for polish
  void LAYOUT;
  return canvas;
}
