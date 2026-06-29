"use client";

import { useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";
import { Popover } from "@/components/ui/Popover";
import {
  Check2,
  ChevronDown,
  Eye,
  Redo,
  Undo,
  Upload,
} from "@/components/ui/Icons";
import { Toolbar } from "@/components/editor/Toolbar";
import { CardListPanel } from "@/components/editor/CardListPanel";
import { A4Canvas } from "@/components/editor/A4Canvas";
import { PageNavigator } from "@/components/editor/PageNavigator";

function TopBar() {
  const docTitle = useStore((s) => s.docTitle);
  const setDocTitle = useStore((s) => s.setDocTitle);
  const setScreen = useStore((s) => s.setScreen);
  const undo = useStore((s) => s.undo);
  const redo = useStore((s) => s.redo);
  const canUndo = useStore((s) => s.past.length > 0);
  const canRedo = useStore((s) => s.future.length > 0);

  return (
    <header className="no-print flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/80 px-5 backdrop-blur-xl">
      <div className="flex items-center gap-3">
        <LogoMark size={32} />
        <span className="hidden text-[17px] font-bold tracking-tight sm:block">
          <span className="text-ink">Page</span>
          <span className="text-gradient">lelo</span>
        </span>
        <span className="mx-1 h-6 w-px bg-slate-200" />
        <Popover
          align="left"
          trigger={() => (
            <span className="flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-sm font-semibold text-ink transition-colors hover:bg-slate-100">
              {docTitle || "Untitled"}
              <ChevronDown className="text-[15px] text-slate-400" />
            </span>
          )}
        >
          {(close) => (
            <div className="p-1">
              <input
                autoFocus
                defaultValue={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && close()}
                className="w-56 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-soft"
                placeholder="Project name"
              />
            </div>
          )}
        </Popover>
        <span className="hidden items-center gap-1.5 text-xs font-medium text-slate-400 md:flex">
          <Check2 className="text-[15px] text-emerald-500" />
          Saved
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={undo}
          disabled={!canUndo}
          title="Undo"
          className="grid h-9 w-9 place-items-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 disabled:opacity-30"
        >
          <Undo className="text-[18px]" />
        </button>
        <button
          onClick={redo}
          disabled={!canRedo}
          title="Redo"
          className="grid h-9 w-9 place-items-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 disabled:opacity-30"
        >
          <Redo className="text-[18px]" />
        </button>
        <span className="mx-1 h-6 w-px bg-slate-200" />
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setScreen("export")}
          leftIcon={<Eye />}
        >
          Preview
        </Button>
        <Button
          size="sm"
          onClick={() => setScreen("export")}
          leftIcon={<Upload />}
        >
          Export
        </Button>
      </div>
    </header>
  );
}

export function EditorScreen() {
  return (
    <div className={cn("flex h-full w-full flex-col bg-canvas")}>
      <TopBar />
      <Toolbar />
      <div className="flex flex-1 overflow-hidden">
        <CardListPanel />
        <A4Canvas />
        <PageNavigator />
      </div>
    </div>
  );
}
