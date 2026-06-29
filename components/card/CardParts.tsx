import type { CSSProperties } from "react";
import { THEME_STYLES, type ThemeStyle } from "@/lib/constants";
import type { Card, ThemeId } from "@/lib/types";
import { mmToPx } from "@/lib/utils";

export const CARD_PAD_MM = 5;
export const CARD_RADIUS_MM = 3;

export function getThemeStyle(themeId: ThemeId): ThemeStyle {
  return THEME_STYLES[themeId];
}

export function cardFrameStyle(theme: ThemeStyle): CSSProperties {
  return {
    background: theme.surfaceCss ?? theme.surface,
    border: `${theme.borderWidth}px solid ${theme.border}`,
    borderRadius: mmToPx(CARD_RADIUS_MM),
    boxShadow:
      "0 1px 2px rgba(15,23,42,0.04), 0 10px 26px -16px rgba(15,23,42,0.25)",
  };
}

export function titleOffsetPx(card: Card): number {
  const titleFont = card.style.fontSize + 1;
  return mmToPx(CARD_PAD_MM) + titleFont * 1.35 + 6;
}

/** The ruled-lines / grid background layer for the card body. */
export function CardLines({ card, theme }: { card: Card; theme: ThemeStyle }) {
  if (theme.pattern === "none") return null;
  const pad = mmToPx(CARD_PAD_MM);
  const lineGap = Math.max(8, card.style.fontSize * card.style.lineHeight);
  const top = titleOffsetPx(card) + (theme.header ? mmToPx(4) : 0);

  const horizontal = `repeating-linear-gradient(to bottom, transparent 0, transparent ${
    lineGap - 1
  }px, ${theme.line} ${lineGap - 1}px, ${theme.line} ${lineGap}px)`;
  const grid =
    theme.pattern === "grid"
      ? `, repeating-linear-gradient(to right, transparent 0, transparent ${
          lineGap - 1
        }px, ${theme.line} ${lineGap - 1}px, ${theme.line} ${lineGap}px)`
      : "";

  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: pad,
        right: pad,
        top,
        bottom: pad,
        backgroundImage: horizontal + grid,
      }}
    />
  );
}

export function CardMargin({ theme }: { theme: ThemeStyle }) {
  if (!theme.marginRule) return null;
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: mmToPx(CARD_PAD_MM * 1.6),
        top: mmToPx(CARD_PAD_MM),
        bottom: mmToPx(CARD_PAD_MM),
        width: 1.5,
        background: "rgba(124,58,237,0.35)",
      }}
    />
  );
}

export function CardAccentBar({ theme }: { theme: ThemeStyle }) {
  if (!theme.marker) return null;
  return (
    <div
      aria-hidden
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        bottom: 0,
        width: mmToPx(3),
        background: "linear-gradient(180deg,#2563eb,#7c3aed)",
      }}
    />
  );
}

export function CardEmoji({ card }: { card: Card }) {
  if (!card.emoji) return null;
  const size = Math.min(mmToPx(card.h) * 0.4, mmToPx(card.w) * 0.3);
  return (
    <span
      aria-hidden
      style={{
        position: "absolute",
        right: mmToPx(CARD_PAD_MM),
        top: mmToPx(card.h) * 0.42 - size / 2,
        fontSize: size,
        lineHeight: 1,
        userSelect: "none",
        filter: "drop-shadow(0 6px 10px rgba(15,23,42,0.12))",
      }}
    >
      {card.emoji}
    </span>
  );
}

export function titleStyle(card: Card, theme: ThemeStyle): CSSProperties {
  const isGradient = theme.titleMode === "gradient";
  return {
    fontFamily: card.style.fontFamily,
    fontSize: card.style.fontSize + 1,
    fontWeight: 600,
    lineHeight: 1.25,
    letterSpacing: "-0.01em",
    color: isGradient ? "transparent" : theme.titleMode,
    backgroundImage: isGradient
      ? "linear-gradient(100deg,#2563eb,#7c3aed)"
      : undefined,
    WebkitBackgroundClip: isGradient ? "text" : undefined,
    backgroundClip: isGradient ? "text" : undefined,
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical",
    overflow: "hidden",
  };
}

export function bodyTextStyle(card: Card, theme: ThemeStyle): CSSProperties {
  return {
    fontFamily: card.style.fontFamily,
    fontSize: card.style.fontSize,
    fontWeight: card.style.bold ? 600 : 400,
    fontStyle: card.style.italic ? "italic" : "normal",
    textDecoration: card.style.underline ? "underline" : "none",
    textAlign: card.style.align,
    lineHeight: card.style.lineHeight,
    color: card.style.color ?? theme.text,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
  };
}
