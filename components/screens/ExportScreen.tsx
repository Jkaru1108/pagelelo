"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { getSize, getTheme } from "@/lib/constants";
import { useStore } from "@/lib/store";
import { EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import {
  exportJSON,
  exportPDF,
  exportPNG,
  printProject,
} from "@/lib/export";
import { PageThumb } from "@/components/card/Thumbs";
import { Button } from "@/components/ui/Button";
import { LogoMark } from "@/components/ui/Logo";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Code,
  FileText,
  ImageIcon,
  Layers,
  Palette,
  Printer,
  Ruler,
  Shield,
  Upload,
} from "@/components/ui/Icons";

function projectFromState() {
  const s = useStore.getState();
  return {
    docTitle: s.docTitle,
    sizeId: s.sizeId,
    themeId: s.themeId,
    pages: s.pages,
    defaultStyle: s.defaultStyle,
  };
}

function Spinner() {
  return (
    <svg className="animate-spin text-[18px]" width="1em" height="1em" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

function SummaryRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 py-2.5">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-soft/15 text-[17px] text-brand-2">
        {icon}
      </span>
      <span className="flex-1 text-sm text-slate-500">{label}</span>
      <span className="text-sm font-semibold text-ink">{value}</span>
    </div>
  );
}

function ExportRow({
  icon,
  title,
  sub,
  onClick,
  busy,
  accentClass,
}: {
  icon: React.ReactNode;
  title: string;
  sub: string;
  onClick: () => void;
  busy?: boolean;
  accentClass: string;
}) {
  return (
    <button
      onClick={onClick}
      disabled={busy}
      className="group flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 text-left transition-all hover:-translate-y-0.5 hover:border-soft hover:shadow-soft disabled:opacity-60"
    >
      <span className={cn("grid h-10 w-10 place-items-center rounded-xl text-[19px]", accentClass)}>
        {busy ? <Spinner /> : icon}
      </span>
      <span className="flex-1">
        <span className="block text-sm font-semibold text-ink">{title}</span>
        <span className="block text-xs text-slate-500">{sub}</span>
      </span>
      <ChevronRight className="text-[18px] text-slate-300 transition-colors group-hover:text-slate-500" />
    </button>
  );
}

export function ExportScreen() {
  const pages = useStore((s) => s.pages);
  const themeId = useStore((s) => s.themeId);
  const sizeId = useStore((s) => s.sizeId);
  const docTitle = useStore((s) => s.docTitle);
  const activePageId = useStore((s) => s.activePageId);
  const setScreen = useStore((s) => s.setScreen);

  const [busy, setBusy] = useState<string | null>(null);
  const [index, setIndex] = useState(() =>
    Math.max(0, pages.findIndex((p) => p.id === activePageId)),
  );

  const totalCards = pages.reduce((n, p) => n + p.cards.length, 0);
  const size = getSize(sizeId);
  const theme = getTheme(themeId);
  const current = pages[Math.min(index, pages.length - 1)] ?? pages[0];

  const run = async (key: string, fn: () => void | Promise<void>) => {
    setBusy(key);
    try {
      await fn();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="flex h-full w-full flex-col bg-canvas">
      {/* top bar */}
      <header className="flex min-h-16 flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-white/80 px-3 py-2 backdrop-blur-xl sm:px-5 sm:py-0">
        <div className="flex items-center gap-3">
          <LogoMark size={32} />
          <div>
            <h1 className="text-[15px] font-bold leading-tight text-ink">
              Download &amp; Print
            </h1>
            <p className="text-xs text-slate-400">Your cards are ready.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setScreen("editor")}
            leftIcon={<ArrowLeft />}
          >
            Back to Editor
          </Button>
          <Button
            size="sm"
            onClick={() => run("all", () => exportPDF(projectFromState()))}
            leftIcon={busy === "all" ? <Spinner /> : <Upload />}
          >
            <span className="hidden sm:inline">Download All</span>
            <span className="sm:hidden">Download</span>
          </Button>
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden md:flex-row">
        {/* left: pages */}
        <aside className="flex h-[158px] w-full shrink-0 flex-col border-b border-slate-200/80 bg-white/70 backdrop-blur-xl md:h-auto md:w-[210px] md:border-b-0 md:border-r">
          <div className="px-4 pb-1 pt-3 md:px-5 md:pt-5">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Pages
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Preview &amp; download page by page.
            </p>
          </div>
          <div className="soft-scroll flex min-h-0 flex-1 gap-3 overflow-x-auto overflow-y-hidden p-3 md:block md:space-y-3 md:overflow-y-auto md:overflow-x-hidden md:p-4">
            {pages.map((page, i) => (
              <button
                key={page.id}
                onClick={() => setIndex(i)}
                className={cn(
                  "block min-w-[132px] rounded-2xl p-[2px] text-left transition-shadow md:w-full md:min-w-0",
                  i === index ? "shadow-glow" : "shadow-soft hover:shadow-float",
                )}
                style={{
                  backgroundImage:
                    i === index
                      ? "linear-gradient(130deg,#2563eb,#7c3aed)"
                      : undefined,
                }}
              >
                <div
                  className={cn(
                    "rounded-[15px] bg-white p-2",
                    i !== index && "ring-1 ring-slate-200",
                  )}
                >
                  <div className="flex justify-center overflow-hidden rounded-md">
                    <PageThumb page={page} themeId={themeId} width={120} />
                  </div>
                  <div className="mt-2 flex items-center justify-between px-1">
                    <span className="text-xs font-semibold text-ink">
                      Page {i + 1}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {page.cards.length} cards
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </aside>

        {/* center: preview */}
        <section className="flex min-h-0 flex-1 flex-col overflow-hidden bg-canvas">
          <header className="flex min-h-12 items-center px-4 sm:px-6">
            <div className="truncate text-sm">
              <span className="font-semibold text-ink">Print Preview</span>{" "}
              <span className="text-slate-400">· A4 (210 × 297 mm)</span>
            </div>
          </header>
          <div className="soft-scroll flex min-h-0 flex-1 items-center justify-center overflow-auto p-4 sm:p-8">
            <motion.div
              key={current?.id}
              initial={{ opacity: 0, y: 12, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="relative"
            >
              <CropMarks />
              <div className="overflow-hidden rounded-[6px] shadow-float">
                <PageThumb page={current} themeId={themeId} width={392} />
              </div>
            </motion.div>
          </div>
          <footer className="flex h-14 items-center justify-center gap-4 border-t border-slate-200/70">
            <button
              onClick={() => setIndex((i) => Math.max(0, i - 1))}
              disabled={index <= 0}
              className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronLeft className="text-[18px]" />
            </button>
            <span className="text-sm font-medium text-slate-500">
              Page {Math.min(index + 1, pages.length)} of {pages.length}
            </span>
            <button
              onClick={() => setIndex((i) => Math.min(pages.length - 1, i + 1))}
              disabled={index >= pages.length - 1}
              className="grid h-9 w-9 place-items-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronRight className="text-[18px]" />
            </button>
          </footer>
        </section>

        {/* right: summary + export */}
        <aside className="soft-scroll max-h-[42vh] w-full shrink-0 space-y-5 overflow-y-auto border-t border-slate-200/80 bg-white/70 p-4 backdrop-blur-xl md:max-h-none md:w-[320px] md:border-l md:border-t-0 md:p-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-soft">
            <h2 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Summary
            </h2>
            <div className="mt-2 divide-y divide-slate-100">
              <SummaryRow icon={<FileText />} label="Total Pages" value={`${pages.length}`} />
              <SummaryRow icon={<Layers />} label="Total Cards" value={`${totalCards}`} />
              <SummaryRow icon={<Ruler />} label="Card Size" value={size.label} />
              <SummaryRow icon={<FileText />} label="Card Type" value={size.sub} />
              <SummaryRow icon={<Palette />} label="Theme" value={theme.label} />
            </div>
          </div>

          <div>
            <h2 className="px-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Export &amp; Download
            </h2>
            <div className="mt-3 space-y-2.5">
              <ExportRow
                icon={<FileText />}
                title="Download PDF"
                sub="Best for printing &amp; sharing"
                accentClass="bg-brand-2/10 text-brand-2"
                busy={busy === "pdf"}
                onClick={() => run("pdf", () => exportPDF(projectFromState()))}
              />
              <ExportRow
                icon={<ImageIcon />}
                title="Download PNG"
                sub="High-quality images"
                accentClass="bg-brand/10 text-brand"
                busy={busy === "png"}
                onClick={() => run("png", () => exportPNG(projectFromState()))}
              />
              <ExportRow
                icon={<Code />}
                title="Export JSON"
                sub="Save your project file"
                accentClass="bg-soft/20 text-brand-2"
                onClick={() => exportJSON(projectFromState())}
              />
              <ExportRow
                icon={<Printer />}
                title="Print Now"
                sub="Send directly to printer"
                accentClass="bg-slate-100 text-slate-600"
                onClick={() => printProject(projectFromState())}
              />
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-2xl bg-soft/10 p-4">
            <Shield className="mt-0.5 text-[20px] text-brand-2" />
            <div>
              <div className="text-sm font-semibold text-ink">
                Your data is safe
              </div>
              <p className="mt-0.5 text-xs leading-snug text-slate-500">
                Everything is generated locally on your device — no uploads, no
                accounts. Happy studying.
              </p>
            </div>
          </div>

          <p className="px-1 text-center text-[11px] text-slate-400">
            {docTitle}
          </p>
        </aside>
      </div>
    </div>
  );
}

function CropMarks() {
  const ticks = [
    { top: -14, left: -14, rotate: 0 },
    { top: -14, right: -14, rotate: 90 },
    { bottom: -14, left: -14, rotate: 270 },
    { bottom: -14, right: -14, rotate: 180 },
  ];
  return (
    <>
      {ticks.map((t, i) => (
        <span
          key={i}
          className="pointer-events-none absolute text-slate-300"
          style={{
            top: t.top,
            left: t.left,
            right: t.right,
            bottom: t.bottom,
            transform: `rotate(${t.rotate}deg)`,
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M1 1v6M1 1h6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </span>
      ))}
    </>
  );
}
