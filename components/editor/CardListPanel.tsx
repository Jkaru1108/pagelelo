"use client";

import { Reorder } from "framer-motion";
import { getSize } from "@/lib/constants";
import { gridFor } from "@/lib/layout";
import { useStore } from "@/lib/store";
import type { Card } from "@/lib/types";
import { cn, round } from "@/lib/utils";
import { Popover } from "@/components/ui/Popover";
import {
  Copy,
  DotsVertical,
  Grip,
  Plus,
  Trash,
} from "@/components/ui/Icons";

export function CardListPanel() {
  const pages = useStore((s) => s.pages);
  const activePageId = useStore((s) => s.activePageId);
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
    <aside className="no-print flex h-[138px] w-full shrink-0 flex-col border-b border-slate-200/80 bg-white/70 backdrop-blur-xl md:h-auto md:w-[256px] md:border-b-0 md:border-r">
      <div className="px-4 pb-2 pt-3 md:px-5 md:pb-3 md:pt-5">
        <div className="flex items-center justify-between">
          <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Cards on this page
          </h2>
          <span className="rounded-full bg-soft/15 px-2 py-0.5 text-xs font-semibold text-brand-2">
            {page.cards.length}
          </span>
        </div>
      </div>

      <div className="soft-scroll flex min-h-0 flex-1 overflow-x-auto overflow-y-hidden px-3 md:block md:overflow-y-auto md:overflow-x-hidden md:px-4">
        {page.cards.length === 0 && (
          <p className="px-1 py-6 text-center text-sm text-slate-400">
            No cards yet. Add one below.
          </p>
        )}
        <Reorder.Group
          axis="y"
          values={page.cards}
          onReorder={onReorder}
          className="flex gap-2.5 md:block md:space-y-2.5"
        >
          {page.cards.map((card, i) => {
            const selected = card.id === selectedCardId;
            return (
              <Reorder.Item
                key={card.id}
                value={card}
                whileDrag={{ scale: 1.03 }}
                className="list-none min-w-[190px] md:min-w-0"
              >
                <div
                  onClick={() => selectCard(card.id)}
                  className={cn(
                    "cursor-pointer rounded-2xl border bg-white px-3 py-3 transition-colors",
                    selected
                      ? "border-transparent ring-2 ring-brand shadow-glow"
                      : "border-slate-200 hover:border-slate-300",
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className="cursor-grab text-slate-300 active:cursor-grabbing">
                      <Grip className="text-[16px]" />
                    </span>
                    <span className="grid h-5 w-5 place-items-center rounded-full bg-brand-gradient text-[11px] font-semibold text-white">
                      {i + 1}
                    </span>
                    <span className="flex-1 truncate text-sm font-medium text-ink">
                      {card.title || `Card ${i + 1}`}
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
                </div>
              </Reorder.Item>
            );
          })}
        </Reorder.Group>
      </div>

      <div className="flex items-center gap-2 border-t border-slate-200/70 p-3 md:block md:space-y-3 md:p-4">
        <button
          onClick={addCard}
          className="relative flex min-w-[150px] flex-1 items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-soft/70 bg-soft/5 py-2.5 text-sm font-semibold text-brand-2 transition-colors hover:bg-soft/10 md:w-full md:py-3"
        >
          <Plus className="text-[17px]" /> Add Card
        </button>

        <p className="hidden text-center text-xs text-slate-400 md:block">
          {page.cards.length >= gridFor(getSize(sizeId)).slotsPerPage
            ? "This paper is full. Add a new page to continue."
            : "Cards are added to this paper in order."}
        </p>
      </div>
    </aside>
  );
}
