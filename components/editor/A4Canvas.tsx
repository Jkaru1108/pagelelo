"use client";

import { useEffect, useRef, useState } from "react";
import { CARD_SIZES, getSize } from "@/lib/constants";
import { gridFor } from "@/lib/layout";
import { useStore, ZOOM_MAX, ZOOM_MIN } from "@/lib/store";
import { mmToPx } from "@/lib/utils";
import { Sheet, SHEET_H, SHEET_W } from "@/components/card/Sheet";
import { CanvasCard } from "./CanvasCard";
import { Expand, Minus, Plus } from "@/components/ui/Icons";
import { Popover } from "@/components/ui/Popover";

export function A4Canvas() {
  const pages = useStore((s) => s.pages);
  const activePageId = useStore((s) => s.activePageId);
  const themeId = useStore((s) => s.themeId);
  const sizeId = useStore((s) => s.sizeId);
  const selectedCardId = useStore((s) => s.selectedCardId);
  const zoom = useStore((s) => s.zoom);
  const setZoom = useStore((s) => s.setZoom);
  const setSize = useStore((s) => s.setSize);
  const addCard = useStore((s) => s.addCard);
  const selectCard = useStore((s) => s.selectCard);

  const viewportRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });

  const page = pages.find((p) => p.id === activePageId) ?? pages[0];
  const grid = gridFor(getSize(sizeId));
  // Show one intentional starter surface, not every available grid slot.
  // Additional cards are created explicitly with the Add Card action.
  const emptySlots = page.cards.length === 0 ? 1 : 0;

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const r = entries[0].contentRect;
      setVp({ w: r.width, h: r.height });
    });
    ro.observe(el);
    setVp({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  const fit =
    vp.w > 0 && vp.h > 0
      ? Math.min((vp.w - 56) / SHEET_W, (vp.h - 56) / SHEET_H)
      : 0.5;
  const displayScale = Math.max(0.05, fit * (zoom / 100));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.isContentEditable || t.tagName === "INPUT" || t.tagName === "TEXTAREA")
        return;
      const { selectedCardId: id, deleteCard, selectCard: sel } =
        useStore.getState();
      if ((e.key === "Delete" || e.key === "Backspace") && id) {
        e.preventDefault();
        deleteCard(id);
      } else if (e.key === "Escape") {
        sel(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const toggleFullscreen = () => {
    const el = shellRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.();
  };

  return (
    <section ref={shellRef} className="flex min-h-0 flex-1 flex-col bg-canvas">
      <header className="no-print flex min-h-12 flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-6 sm:py-0">
        <div className="flex min-w-0 items-center gap-2 text-sm sm:gap-3">
          <span className="font-semibold text-ink">A4 Paper</span>
          <span className="hidden text-slate-400 sm:inline">(210 × 297 mm)</span>
          <Popover
            align="left"
            trigger={(open) => (
              <button
                type="button"
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  open
                    ? "border-soft bg-soft/10 text-brand-2"
                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {getSize(sizeId).label} · {grid.slotsPerPage}/page
              </button>
            )}
          >
            {(close) => (
              <div className="w-56 p-1">
                <p className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Card size &amp; layout
                </p>
                {CARD_SIZES.map((option) => {
                  const optionGrid = gridFor(option);
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setSize(option.id);
                        close();
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm hover:bg-slate-100"
                    >
                      <span>
                        <span className="block font-medium text-ink">{option.label}</span>
                        <span className="block text-xs text-slate-400">{option.sub}</span>
                      </span>
                      <span className="text-xs font-semibold text-brand-2">
                        {optionGrid.slotsPerPage}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </Popover>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex h-9 items-center rounded-xl border border-slate-200 bg-white">
            <button
              onClick={() => setZoom(zoom - 10)}
              disabled={zoom <= ZOOM_MIN}
              className="grid h-full w-8 place-items-center rounded-l-xl text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              title="Zoom out"
            >
              <Minus className="text-[15px]" />
            </button>
            <span className="w-12 text-center text-sm font-semibold text-ink tabular-nums">
              {zoom}%
            </span>
            <button
              onClick={() => setZoom(zoom + 10)}
              disabled={zoom >= ZOOM_MAX}
              className="grid h-full w-8 place-items-center rounded-r-xl text-slate-600 hover:bg-slate-100 disabled:opacity-40"
              title="Zoom in"
            >
              <Plus className="text-[15px]" />
            </button>
          </div>
          <button
            onClick={toggleFullscreen}
            className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
            title="Fullscreen"
          >
            <Expand className="text-[16px]" />
          </button>
        </div>
      </header>

      <div ref={viewportRef} className="soft-scroll relative min-h-0 flex-1 overflow-auto overscroll-contain">
        <div
          className="flex min-h-full min-w-max items-center justify-center p-4 sm:p-7"
          data-canvas-bg="true"
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).dataset.canvasBg) selectCard(null);
          }}
        >
          <div
            style={{
              width: SHEET_W * displayScale,
              height: SHEET_H * displayScale,
            }}
            data-canvas-bg="true"
          >
            <div
              style={{
                width: SHEET_W,
                height: SHEET_H,
                transform: `scale(${displayScale})`,
                transformOrigin: "top left",
              }}
            >
              <Sheet>
                {/* empty grid placeholders */}
                {Array.from({ length: emptySlots }).map((_, i) => {
                  const { x, y } = grid.slot(page.cards.length + i);
                  return (
                    <button
                      key={`slot-${i}`}
                      onClick={addCard}
                      className="absolute rounded-[12px] border border-slate-200 bg-white shadow-[0_5px_16px_-12px_rgba(15,23,42,0.5)] transition-all hover:-translate-y-0.5 hover:border-soft hover:shadow-soft"
                      style={{
                        left: mmToPx(x),
                        top: mmToPx(y),
                        width: mmToPx(grid.cellW),
                        height: mmToPx(grid.cellH),
                        backgroundImage:
                          "repeating-linear-gradient(to bottom, transparent 0, transparent 10px, rgba(148,163,184,0.16) 10px, rgba(148,163,184,0.16) 11px)",
                      }}
                      title="Add a card here"
                    />
                  );
                })}

                {page.cards.map((card, index) => (
                  <CanvasCard
                    key={card.id}
                    card={card}
                    cardNumber={index + 1}
                    themeId={themeId}
                    displayScale={displayScale}
                    selected={selectedCardId === card.id}
                  />
                ))}
              </Sheet>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
