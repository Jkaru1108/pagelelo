"use client";

import { useEffect, useRef, useState } from "react";
import { A4, EMOJIS } from "@/lib/constants";
import { useStore } from "@/lib/store";
import type { Card, ThemeId } from "@/lib/types";
import { clamp, cn, mmToPx, pxToMm } from "@/lib/utils";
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
  themeId,
  displayScale,
  selected,
}: {
  card: Card;
  themeId: ThemeId;
  displayScale: number;
  selected: boolean;
}) {
  const theme = getThemeStyle(themeId);
  const pad = mmToPx(CARD_PAD_MM);
  const dragRef = useRef<DragState | null>(null);
  const titleRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const [editing, setEditing] = useState(false);
  const [grabbing, setGrabbing] = useState(false);
  const [emojiOpen, setEmojiOpen] = useState(false);
  const editDirty = useRef(false);

  const editInput = (patch: Partial<Card>) => {
    if (!editDirty.current) {
      editDirty.current = true;
      useStore.getState().commit();
    }
    useStore.getState().updateCard(card.id, patch);
  };

  // Keep uncontrolled editables in sync without disturbing the caret.
  useEffect(() => {
    if (titleRef.current && document.activeElement !== titleRef.current) {
      titleRef.current.textContent = card.title;
    }
  }, [card.title]);
  useEffect(() => {
    if (bodyRef.current && document.activeElement !== bodyRef.current) {
      bodyRef.current.textContent = card.body;
    }
  }, [card.body]);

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
    if (editing) return;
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

  const enterEdit = (which: "title" | "body") => {
    editDirty.current = false;
    setEditing(true);
    requestAnimationFrame(() => {
      const el = which === "title" ? titleRef.current : bodyRef.current;
      el?.focus();
      const sel = window.getSelection();
      if (el && sel) {
        const range = document.createRange();
        range.selectNodeContents(el);
        range.collapse(false);
        sel.removeAllRanges();
        sel.addRange(range);
      }
    });
  };

  const commit = () => {
    setEditing(false);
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
      onDoubleClick={(e) => {
        const t = e.target as HTMLElement;
        enterEdit(t === bodyRef.current ? "body" : "title");
      }}
      className={cn("absolute touch-none", editing ? "cursor-text" : "cursor-grab")}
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

        {/* title */}
        <div
          ref={titleRef}
          contentEditable={editing}
          suppressContentEditableWarning
          data-placeholder="Title"
          onPointerDown={(e) => editing && e.stopPropagation()}
          onInput={(e) =>
            editInput({ title: e.currentTarget.textContent ?? "" })
          }
          onBlur={commit}
          className="outline-none"
          style={{
            position: "absolute",
            left: pad + (theme.marker ? mmToPx(3) : 0),
            right: pad + mmToPx(card.w) * 0.22,
            top: pad,
            ...titleStyle(card, theme),
          }}
        />

        {/* body */}
        <div
          ref={bodyRef}
          contentEditable={editing}
          suppressContentEditableWarning
          data-placeholder="Double-click to add notes…"
          onPointerDown={(e) => editing && e.stopPropagation()}
          onInput={(e) => editInput({ body: e.currentTarget.textContent ?? "" })}
          onBlur={commit}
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
        />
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
    </div>
  );
}
