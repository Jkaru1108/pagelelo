"use client";

import { motion } from "framer-motion";
import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { PageThumb } from "@/components/card/Thumbs";
import { Popover } from "@/components/ui/Popover";
import { DotsVertical, Plus, Trash } from "@/components/ui/Icons";

const THUMB_W = 150;

export function PageNavigator() {
  const pages = useStore((s) => s.pages);
  const activePageId = useStore((s) => s.activePageId);
  const themeId = useStore((s) => s.themeId);
  const setActivePage = useStore((s) => s.setActivePage);
  const addPage = useStore((s) => s.addPage);
  const deletePage = useStore((s) => s.deletePage);

  return (
    <aside className="no-print flex h-[168px] w-full shrink-0 flex-col border-t border-slate-200/80 bg-white/70 backdrop-blur-xl md:h-auto md:w-[228px] md:border-l md:border-t-0">
      <div className="px-4 pb-2 pt-3 md:px-5 md:pb-3 md:pt-5">
        <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Pages (A4)
        </h2>
      </div>

      <div className="soft-scroll flex min-h-0 flex-1 gap-3 overflow-x-auto overflow-y-hidden px-4 pb-3 md:block md:space-y-4 md:overflow-y-auto md:overflow-x-hidden md:px-5 md:pb-4">
        {pages.map((page, i) => {
          const active = page.id === activePageId;
          return (
            <motion.div
              key={page.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative min-w-[150px] md:min-w-0"
            >
              <button
                onClick={() => setActivePage(page.id)}
                className={cn(
                  "group relative block w-full overflow-hidden rounded-2xl p-[2px] transition-shadow",
                  active ? "shadow-glow" : "shadow-soft hover:shadow-float",
                )}
                style={{
                  backgroundImage: active
                    ? "linear-gradient(130deg,#2563eb,#7c3aed)"
                    : undefined,
                }}
              >
                <div
                  className={cn(
                    "overflow-hidden rounded-[15px] bg-white",
                    !active && "ring-1 ring-slate-200",
                  )}
                >
                  <div className="flex items-center justify-center bg-slate-50/60 p-2">
                    <div className="overflow-hidden rounded-md shadow-soft">
                      <PageThumb page={page} themeId={themeId} width={THUMB_W} />
                    </div>
                  </div>
                </div>
              </button>

              <span
                className={cn(
                  "absolute left-3 top-3 grid h-6 w-6 place-items-center rounded-full text-xs font-semibold",
                  active
                    ? "bg-brand-gradient text-white shadow-glow"
                    : "bg-white text-slate-500 shadow-soft",
                )}
              >
                {i + 1}
              </span>

              <div className="absolute right-2.5 top-2.5">
                <Popover
                  align="right"
                  trigger={() => (
                    <span className="grid h-6 w-6 place-items-center rounded-lg bg-white/90 text-slate-500 shadow-soft hover:text-ink">
                      <DotsVertical className="text-[16px]" />
                    </span>
                  )}
                >
                  {(close) => (
                    <button
                      disabled={pages.length <= 1}
                      onClick={() => {
                        deletePage(page.id);
                        close();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-rose-500 transition-colors hover:bg-rose-50 disabled:opacity-40"
                    >
                      <Trash className="text-[16px]" /> Delete page
                    </button>
                  )}
                </Popover>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="border-t border-slate-200/70 p-3 md:p-4">
        <button
          onClick={addPage}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white py-3 text-sm font-semibold text-slate-600 transition-colors hover:border-soft hover:text-brand-2"
        >
          <Plus className="text-[17px]" /> Add Page
        </button>
      </div>
    </aside>
  );
}
