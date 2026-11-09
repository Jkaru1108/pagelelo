"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { createPortal } from "react-dom";
import { A4, EMOJIS, FONTS } from "@/lib/constants";
import { useStore } from "@/lib/store";
import type { Card, ThemeId } from "@/lib/types";
import { clamp, mmToPx, pxToMm } from "@/lib/utils";
import {
  CARD_PAD_MM,
  CardAccentBar,
  CardLines,
  CardMargin,
  bodyTextStyle,
  cardFrameStyle,
  getThemeStyle,
  titleOffsetPx,
  titleStyle,
} from "@/components/card/CardParts";

const MIN_W = 36;
const MIN_H = 26;

interface DragState {
  mode: "drag" | "resize";
  sx: number;
  sy: number;
  ox: number;
  oy: number;
  ow: number;
  oh: number;
  scale: number;
  moved: boolean;
  committed: boolean;
}

export function CanvasCard({
  card,
  cardNumber,
  themeId,
  displayScale,
  selected,
}: {
  card: Card;
  cardNumber: number;
  themeId: ThemeId;
  displayScale: number;
  selected: boolean;
}) {
  const theme = getThemeStyle(themeId);
  const pad = mmToPx(CARD_PAD_MM);
  const editorScale = Math.min(
    1.55,
    920 / mmToPx(card.w),
    680 / mmToPx(card.h),
  );
  const dragRef = useRef<DragState | null>(null);
  const [grabbing, setGrabbing] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [draftTitle, setDraftTitle] = useState(card.title);
  const [draftBody, setDraftBody] = useState(card.body);
  const [draftEmoji, setDraftEmoji] = useState(card.emoji ?? "");
  const [draftStyle, setDraftStyle] = useState(card.style);

  // Stable pointer listeners (created once) that read live state from refs.
  const listeners = useRef<{
    move: (e: PointerEvent) => void;
    up: () => void;
  } | null>(null);
  if (!listeners.current) {
    function move(e: PointerEvent) {
      const d = dragRef.current;
      if (!d) return;
      const dxmm = pxToMm((e.clientX - d.sx) / d.scale);
      const dymm = pxToMm((e.clientY - d.sy) / d.scale);
      if (Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) > 3) {
        if (!d.committed) {
          d.committed = true;
          useStore.getState().commit();
        }
        d.moved = true;
      }
      if (!d.moved) return;
      const { moveCard, resizeCard, selectedCardId } = useStore.getState();
      if (!selectedCardId) return;
      if (d.mode === "drag") {
        moveCard(
          selectedCardId,
          clamp(d.ox + dxmm, 0, A4.wmm - d.ow),
          clamp(d.oy + dymm, 0, A4.hmm - d.oh),
        );
      } else {
        resizeCard(
          selectedCardId,
          clamp(d.ow + dxmm, MIN_W, A4.wmm - d.ox),
          clamp(d.oh + dymm, MIN_H, A4.hmm - d.oy),
        );
      }
    }
    function up() {
      dragRef.current = null;
      setGrabbing(false);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    }
    listeners.current = { move, up };
  }

  const beginDrag = (e: React.PointerEvent, mode: "drag" | "resize") => {
    e.preventDefault();
    useStore.getState().selectCard(card.id);
    dragRef.current = {
      mode,
      sx: e.clientX,
      sy: e.clientY,
      ox: card.x,
      oy: card.y,
      ow: card.w,
      oh: card.h,
      scale: displayScale,
      moved: false,
      committed: false,
    };
    if (mode === "drag") setGrabbing(true);
    const l = listeners.current;
    if (!l) return;
    window.addEventListener("pointermove", l.move);
    window.addEventListener("pointerup", l.up);
  };

  useEffect(() => {
    const l = listeners.current;
    return () => {
      if (l) {
        window.removeEventListener("pointermove", l.move);
        window.removeEventListener("pointerup", l.up);
      }
    };
  }, []);

  const openEditor = () => {
    setDraftTitle(card.title);
    setDraftBody(card.body);
    setDraftEmoji(card.emoji ?? "");
    setDraftStyle(card.style);
    setModalOpen(true);
  };

  const saveEditor = () => {
    useStore.getState().commit();
    useStore.getState().updateCard(card.id, {
      title: draftTitle,
      body: draftBody,
      emoji: draftEmoji || undefined,
      style: draftStyle,
    });
    setModalOpen(false);
    useStore.getState().selectCard(null);
  };

  const closeEditor = () => {
    setModalOpen(false);
    useStore.getState().selectCard(null);
  };

  const cycleEmoji = () => {
    const idx = EMOJIS.indexOf(card.emoji ?? "");
    const next = EMOJIS[(idx + 1) % EMOJIS.length];
    useStore.getState().updateCard(card.id, { emoji: next });
    setEmojiOpen(false);
  };

  return (
    <div
      onPointerDown={(e) => beginDrag(e, "drag")}
      onClick={(e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        openEditor();
      }}
      onDoubleClick={(e) => {
        e.preventDefault();
        openEditor();
      }}
      className="absolute touch-none cursor-grab"
      style={{
        left: mmToPx(card.x),
        top: mmToPx(card.y),
        width: mmToPx(card.w),
        height: mmToPx(card.h),
        cursor: grabbing ? "grabbing" : undefined,
      }}
    >
      <div
        className="absolute inset-0 overflow-hidden"
        style={cardFrameStyle(theme)}
      >
        <CardAccentBar theme={theme} />
        <CardLines card={card} theme={theme} />
        <CardMargin theme={theme} />

        {/* emoji (click to change) */}
        {card.emoji && (
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => setEmojiOpen((v) => !v)}
            className="absolute z-10 transition-transform hover:scale-110"
            style={{
              right: pad,
              top: mmToPx(card.h) * 0.42 - Math.min(mmToPx(card.h) * 0.4, mmToPx(card.w) * 0.3) / 2,
              fontSize: Math.min(mmToPx(card.h) * 0.4, mmToPx(card.w) * 0.3),
              lineHeight: 1,
              filter: "drop-shadow(0 6px 10px rgba(15,23,42,0.12))",
            }}
            title="Click to change emoji"
          >
            {card.emoji}
          </button>
        )}

        {emojiOpen && (
          <>
            <div
              className="fixed inset-0 z-20"
              onPointerDown={(e) => {
                e.stopPropagation();
                setEmojiOpen(false);
              }}
            />
            <div
              onPointerDown={(e) => e.stopPropagation()}
              className="absolute right-1 top-1 z-30 grid max-w-[200px] grid-cols-6 gap-1 rounded-2xl border border-slate-200 bg-white p-2 shadow-float"
            >
              {EMOJIS.slice(0, 18).map((em) => (
                <button
                  key={em}
                  className="grid h-7 w-7 place-items-center rounded-lg text-lg hover:bg-slate-100"
                  onClick={() => {
                    useStore.getState().updateCard(card.id, { emoji: em });
                    setEmojiOpen(false);
                  }}
                >
                  {em}
                </button>
              ))}
              <button
                onClick={cycleEmoji}
                className="col-span-6 mt-1 rounded-lg bg-slate-100 py-1 text-xs font-medium text-slate-600 hover:bg-slate-200"
              >
                Shuffle
              </button>
            </div>
          </>
        )}

        {card.title && (
          <div
            className="outline-none"
            style={{
              position: "absolute",
              left: pad + (theme.marker ? mmToPx(3) : 0),
              right: pad + mmToPx(card.w) * 0.22,
              top: pad,
              ...titleStyle(card, theme),
            }}
          >
            {card.title}
          </div>
        )}
        {card.body && (
          <div
            className="outline-none"
            style={{
              position: "absolute",
              left: pad + (theme.marker ? mmToPx(3) : 0),
              right: pad,
              top: titleOffsetPx(card),
              bottom: pad,
              overflow: "hidden",
              ...bodyTextStyle(card, theme),
            }}
          >
            {card.body}
          </div>
        )}
      </div>

      {/* selection chrome */}
      {selected && (
        <>
          <div
            className="pointer-events-none absolute -inset-[3px] rounded-[10px] border-2 border-brand"
            style={{ boxShadow: "0 0 0 4px rgba(124,58,237,0.10)" }}
          />
          {(["tl", "tr", "bl"] as const).map((c) => (
            <span
              key={c}
              className="pointer-events-none absolute h-2.5 w-2.5 rounded-full border-2 border-brand bg-white"
              style={{
                left: c.includes("l") ? -5 : undefined,
                right: c.includes("r") ? -5 : undefined,
                top: c.includes("t") ? -5 : undefined,
                bottom: c.includes("b") ? -5 : undefined,
              }}
            />
          ))}
          {/* functional resize handle (bottom-right) */}
          <span
            onPointerDown={(e) => beginDrag(e, "resize")}
            className="absolute h-3.5 w-3.5 rounded-full border-2 border-brand bg-white shadow-soft"
            style={{
              right: -7,
              bottom: -7,
              cursor: "nwse-resize",
              touchAction: "none",
            }}
          />
        </>
      )}

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {modalOpen && (
              <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
                className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-2 sm:p-5 md:left-[256px] md:right-[228px] md:top-16"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={closeEditor}
              >
                <motion.div
            initial={{ opacity: 0, scale: 0.72, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.82, y: 18 }}
            transition={{ type: "spring", stiffness: 280, damping: 24 }}
            role="dialog"
            aria-modal="true"
            aria-label="Edit card"
                  className="flex max-h-[calc(100dvh-1rem)] w-full max-w-[1320px] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white p-3 shadow-float sm:max-h-[96vh] sm:p-6"
                  onClick={(e) => e.stopPropagation()}
                >
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Card {cardNumber}
                </p>
              </div>
              <button
                type="button"
                onClick={closeEditor}
                className="rounded-xl px-3 py-1.5 text-sm text-slate-500 hover:bg-slate-100"
              >
                Close
              </button>
            </div>

            <div className="mt-5 min-h-0 flex-1 overflow-auto rounded-2xl bg-slate-100 p-4 sm:p-8">
              <div className="mx-auto w-fit rounded-xl shadow-float">
                <div
                  className="relative overflow-hidden"
                  style={{
                    width: mmToPx(card.w) * editorScale,
                    height: mmToPx(card.h) * editorScale,
                  }}
                >
                  <div
                    className="relative overflow-hidden"
                    style={{
                      width: mmToPx(card.w),
                      height: mmToPx(card.h),
                      transform: `scale(${editorScale})`,
                      transformOrigin: "top left",
                      background: theme.surfaceCss ?? theme.surface,
                      border: `${theme.borderWidth}px solid ${theme.border}`,
                      borderRadius: mmToPx(3),
                    }}
                  >
                    <CardLines card={{ ...card, style: draftStyle }} theme={theme} />
                    <CardMargin theme={theme} />
                    <input
                      value={draftTitle}
                      onChange={(e) => setDraftTitle(e.target.value)}
                      aria-label="Card title"
                      placeholder="Card heading"
                      className="absolute bg-transparent p-0 outline-none placeholder:text-slate-300"
                      style={{
                        left: pad,
                        right: pad,
                        top: pad,
                        fontFamily: draftStyle.fontFamily,
                        fontSize: draftStyle.fontSize + 1,
                        fontWeight: 600,
                        lineHeight: 1.25,
                        color: theme.titleMode === "gradient" ? "#2563eb" : theme.titleMode,
                      }}
                    />
                    <textarea
                      value={draftBody}
                      onChange={(e) => setDraftBody(e.target.value)}
                      aria-label="Card notes"
                      placeholder="Write your notes..."
                      className="absolute resize-none bg-transparent p-0 outline-none placeholder:text-slate-300"
                      style={{
                        left: pad,
                        right: pad,
                        top: titleOffsetPx({ ...card, style: draftStyle }),
                        bottom: pad,
                        overflow: "auto",
                        ...bodyTextStyle({ ...card, body: draftBody, style: draftStyle }, theme),
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="soft-scroll mt-4 flex max-h-32 flex-wrap items-center gap-2 overflow-y-auto rounded-2xl border border-slate-200 bg-slate-50 p-2">
              <select
                value={draftStyle.fontFamily}
                onChange={(e) =>
                  setDraftStyle((style) => ({ ...style, fontFamily: e.target.value }))
                }
                className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-sm text-slate-700 outline-none focus:border-soft"
                aria-label="Font family"
              >
                {FONTS.map((font) => (
                  <option key={font.id} value={font.stack}>
                    {font.label}
                  </option>
                ))}
              </select>
              {([
                ["bold", "Bold"],
                ["italic", "Italic"],
                ["underline", "Underline"],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() =>
                    setDraftStyle((style) => ({ ...style, [key]: !style[key] }))
                  }
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                    draftStyle[key]
                      ? "bg-brand-2/10 text-brand-2"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {label}
                </button>
              ))}
              <label className="ml-auto flex items-center gap-2 text-sm text-slate-500">
                Text size
                <input
                  type="number"
                  min={8}
                  max={48}
                  value={draftStyle.fontSize}
                  onChange={(e) =>
                    setDraftStyle((style) => ({
                      ...style,
                      fontSize: clamp(Number(e.target.value) || 8, 8, 48),
                    }))
                  }
                  className="w-16 rounded-lg border border-slate-200 px-2 py-1.5 text-center text-sm text-ink"
                />
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  const idx = EMOJIS.indexOf(draftEmoji);
                  setDraftEmoji(EMOJIS[(idx + 1) % EMOJIS.length]);
                }}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                {draftEmoji ? `Icon ${draftEmoji}` : "Add icon"}
              </button>
              <button
                type="button"
                onClick={closeEditor}
                className="rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveEditor}
                className="rounded-xl bg-brand-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-glow"
              >
                Save card
              </button>
            </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
