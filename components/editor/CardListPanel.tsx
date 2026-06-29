"use client";

import { Reorder } from "framer-motion";
import { getSize } from "@/lib/constants";
import { gridFor } from "@/lib/layout";
import { useStore } from "@/lib/store";
import type { Card } from "@/lib/types";
import { cn, round } from "@/lib/utils";
import { MiniCard } from "@/components/card/Thumbs";
import { Popover } from "@/components/ui/Popover";
import {
  Bulb,
  Copy,
  DotsVertical,
  Grip,
  Plus,
  Trash,
} from "@/components/ui/Icons";

export function CardListPanel() {
  const pages = useStore((s) => s.pages);
  const activePageId = useStore((s) => s.activePageId);
  const themeId = useStore((s) => s.themeId);
  const sizeId = useStore((s) => s.sizeId);
  const selectedCardId = useStore((s) => s.selectedCardId);
  const selectCard = useStore((s) => s.selectCard);
  const addCard = useStore((s) => s.addCard);
  const duplicateCard = useStore((s) => s.duplicateCard);
  const deleteCard = useStore((s) => s.deleteCard);
  const setPageCards = useStore((s) => s.setPageCards);

  const page = pages.find((p) => p.id === activePageId) ?? pages[0];

  const onReorder = (next: Card[]) => {
    const grid = gridFor(getSize(sizeId));
    const repositioned = next.map((c, i) => {
      const { x, y } = grid.slot(i);
      return { ...c, x: round(x), y: round(y) };
    });
    setPageCards(page.id, repositioned);
  };

  return (
    <aside className="no-print flex w-[256px] shrink-0 flex-col border-r border-slate-200/80 bg-white/70 backdrop-blur-xl">
      <div className="px-5 pb-3 pt-5">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Cards on this page
        </h2>
      </div>

      <div className="soft-scroll flex-1 overflow-y-auto px-4">
        {page.cards.length === 0 && (
          <p className="px-1 py-6 text-center text-sm text-slate-400">
            No cards yet. Add one below.
          </p>
        )}
        <Reorder.Group
          axis="y"
          values={page.cards}
          onReorder={onReorder}
          className="space-y-2.5"
        >
          {page.cards.map((card, i) => {
            const selected = card.id === selectedCardId;
            return (
              <Reorder.Item
                key={card.id}
                value={card}
                whileDrag={{ scale: 1.03 }}
                className="list-none"
              >
                <div
                  onClick={() => selectCard(card.id)}
                  className={cn(
                    "cursor-pointer rounded-2xl border bg-white p-2.5 transition-colors",
                    selected
                      ? "border-transparent ring-2 ring-brand shadow-glow"
                      : "border-slate-200 hover:border-slate-300",
                  )}
                >
                  <div className="mb-2 flex items-center gap-2">
                    <span className="cursor-grab text-slate-300 active:cursor-grabbing">
                      <Grip className="text-[16px]" />
                    </span>
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-gradient text-[11px] font-semibold text-white">
                      {i + 1}
                    </span>
                    <span className="flex-1 truncate text-sm font-medium text-ink">
                      {card.title || "Untitled"}
                    </span>
                    <span onClick={(e) => e.stopPropagation()}>
                      <Popover
                        align="right"
                        trigger={() => (
                          <span className="grid h-6 w-6 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-ink">
                            <DotsVertical className="text-[16px]" />
                          </span>
                        )}
                      >
                        {(close) => (
                          <>
                            <button
                              onClick={() => {
                                duplicateCard(card.id);
                                close();
                              }}
                              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-slate-600 transition-colors hover:bg-slate-100"
                            >
                              <Copy className="text-[16px]" /> Duplicate
                            </button>
                            <button
                              onClick={() => {
                                deleteCard(card.id);
                                close();
                              }}
                              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-rose-500 transition-colors hover:bg-rose-50"
                            >
                              <Trash className="text-[16px]" /> Delete
                            </button>
                          </>
                        )}
                      </Popover>
                    </span>
                  </div>
                  <div className="overflow-hidden rounded-lg ring-1 ring-slate-100">
                    <MiniCard card={card} themeId={themeId} width={206} />
                  </div>
                </div>
              </Reorder.Item>
            );
          })}
        </Reorder.Group>
      </div>

      <div className="space-y-3 border-t border-slate-200/70 p-4">
        <button
          onClick={addCard}
          className="relative flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-soft/70 bg-soft/5 py-3 text-sm font-semibold text-brand-2 transition-colors hover:bg-soft/10"
        >
          <Plus className="text-[17px]" /> Add Card
        </button>

        <div className="rounded-2xl bg-soft/10 p-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-brand-2">
            <Bulb className="text-[15px]" /> Tip
          </div>
          <p className="mt-1 text-xs leading-snug text-slate-500">
            Drag &amp; drop cards to rearrange them on the page.
          </p>
        </div>
      </div>
    </aside>
  );
}
