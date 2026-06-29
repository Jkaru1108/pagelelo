"use client";

import { useEffect, useRef, useState } from "react";
import { getSize } from "@/lib/constants";
import { gridFor } from "@/lib/layout";
import { useStore, ZOOM_MAX, ZOOM_MIN } from "@/lib/store";
import { mmToPx } from "@/lib/utils";
import { Sheet, SHEET_H, SHEET_W } from "@/components/card/Sheet";
import { CanvasCard } from "./CanvasCard";
import { Expand, Minus, Plus } from "@/components/ui/Icons";

export function A4Canvas() {
  const pages = useStore((s) => s.pages);
  const activePageId = useStore((s) => s.activePageId);
  const themeId = useStore((s) => s.themeId);
  const sizeId = useStore((s) => s.sizeId);
  const selectedCardId = useStore((s) => s.selectedCardId);
  const zoom = useStore((s) => s.zoom);
  const setZoom = useStore((s) => s.setZoom);
  const addCard = useStore((s) => s.addCard);
  const selectCard = useStore((s) => s.selectCard);

  const viewportRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const [vp, setVp] = useState({ w: 0, h: 0 });

  const page = pages.find((p) => p.id === activePageId) ?? pages[0];
  const grid = gridFor(getSize(sizeId));
  const emptySlots = Math.max(0, grid.slotsPerPage - page.cards.length);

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
    <section ref={shellRef} className="flex flex-1 flex-col bg-canvas">
      <header className="no-print flex h-12 items-center justify-between px-6">
        <div className="text-sm">
          <span className="font-semibold text-ink">A4 Paper</span>{" "}
          <span className="text-slate-400">(210 × 297 mm)</span>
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

      <div ref={viewportRef} className="soft-scroll relative flex-1 overflow-auto">
        <div
          className="flex min-h-full w-full items-center justify-center p-7"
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
                      className="absolute rounded-[12px] border-2 border-dashed border-slate-200 transition-colors hover:border-soft hover:bg-soft/5"
                      style={{
                        left: mmToPx(x),
                        top: mmToPx(y),
                        width: mmToPx(grid.cellW),
                        height: mmToPx(grid.cellH),
                      }}
                      title="Add a card here"
                    />
                  );
                })}

                {page.cards.map((card) => (
                  <CanvasCard
                    key={card.id}
                    card={card}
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
