"use client";

import { useMemo } from "react";
import {
  FONTS,
  FONT_SIZE_MAX,
  FONT_SIZE_MIN,
  fontLabel,
} from "@/lib/constants";
import { useStore } from "@/lib/store";
import type { Card, TextAlign, TextStyle } from "@/lib/types";
import { clamp, cn } from "@/lib/utils";
import { Popover } from "@/components/ui/Popover";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  BoldIcon,
  ChevronDown,
  ItalicIcon,
  ListBullet,
  ListNumber,
  Minus,
  Plus,
  TextSpacing,
  UnderlineIcon,
} from "@/components/ui/Icons";

const TEXT_COLORS = ["#0F172A", "#475569", "#2563EB", "#7C3AED", "#A5B4FC"];
const LINE_HEIGHTS = [
  { label: "Tight", value: 1.2 },
  { label: "Normal", value: 1.5 },
  { label: "Relaxed", value: 1.8 },
  { label: "Loose", value: 2.1 },
];

function Divider() {
  return <span className="mx-1 h-6 w-px bg-slate-200" />;
}

function ToolBtn({
  active,
  onClick,
  title,
  children,
  disabled,
}: {
  active?: boolean;
  onClick: () => void;
  title: string;
  children: React.ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      title={title}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "grid h-9 w-9 place-items-center rounded-xl text-[17px] transition-colors disabled:opacity-40",
        active
          ? "bg-soft/20 text-brand-2"
          : "text-slate-600 hover:bg-slate-100",
      )}
    >
      {children}
    </button>
  );
}

export function Toolbar() {
  const pages = useStore((s) => s.pages);
  const activePageId = useStore((s) => s.activePageId);
  const selectedCardId = useStore((s) => s.selectedCardId);
  const defaultStyle = useStore((s) => s.defaultStyle);
  const patchStyle = useStore((s) => s.patchStyle);
  const updateCard = useStore((s) => s.updateCard);

  const selectedCard: Card | undefined = useMemo(() => {
    if (!selectedCardId) return undefined;
    const page = pages.find((p) => p.id === activePageId);
    return page?.cards.find((c) => c.id === selectedCardId);
  }, [pages, activePageId, selectedCardId]);

  if (!selectedCardId) return null;

  const style: TextStyle = selectedCard?.style ?? defaultStyle;

  const setAlign = (align: TextAlign) => patchStyle({ align });
  const bumpSize = (delta: number) =>
    patchStyle({
      fontSize: clamp(style.fontSize + delta, FONT_SIZE_MIN, FONT_SIZE_MAX),
    });

  const applyList = (kind: "bullet" | "number") => {
    if (!selectedCard) return;
    const lines = selectedCard.body.split("\n");
    const bulletRe = /^•\s+/;
    const numberRe = /^\d+\.\s+/;
    const has = lines.every(
      (l) =>
        l.trim() === "" ||
        (kind === "bullet" ? bulletRe.test(l) : numberRe.test(l)),
    );
    let n = 0;
    const next = lines
      .map((l) => {
        const clean = l.replace(bulletRe, "").replace(numberRe, "");
        if (clean.trim() === "") return clean;
        if (has) return clean;
        n += 1;
        return kind === "bullet" ? `• ${clean}` : `${n}. ${clean}`;
      })
      .join("\n");
    updateCard(selectedCard.id, { body: next });
  };

  return (
    <div className="no-print flex h-14 items-center gap-1 border-b border-slate-200/80 bg-white/80 px-4 backdrop-blur-xl">
      {/* font family */}
      <Popover
        align="left"
        trigger={(open) => (
          <span
            className={cn(
              "flex h-9 min-w-[128px] items-center justify-between gap-2 rounded-xl border px-3 text-sm font-medium transition-colors",
              open
                ? "border-soft bg-soft/10 text-ink"
                : "border-slate-200 text-slate-700 hover:bg-slate-50",
            )}
          >
            <span style={{ fontFamily: style.fontFamily }}>
              {fontLabel(style.fontFamily)}
            </span>
            <ChevronDown className="text-[15px] text-slate-400" />
          </span>
        )}
      >
        {(close) => (
          <div className="min-w-[160px]">
            {FONTS.map((f) => (
              <button
                key={f.id}
                onClick={() => {
                  patchStyle({ fontFamily: f.stack });
                  close();
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors hover:bg-slate-100",
                  style.fontFamily === f.stack && "text-brand-2",
                )}
                style={{ fontFamily: f.stack }}
              >
                {f.label}
                {style.fontFamily === f.stack && <span>•</span>}
              </button>
            ))}
          </div>
        )}
      </Popover>

      <Divider />

      {/* font size */}
      <div className="flex h-9 items-center rounded-xl border border-slate-200">
        <button
          type="button"
          title="Decrease size"
          onClick={() => bumpSize(-1)}
          className="grid h-full w-8 place-items-center rounded-l-xl text-slate-600 hover:bg-slate-100"
        >
          <Minus className="text-[15px]" />
        </button>
        <span className="w-8 text-center text-sm font-semibold text-ink tabular-nums">
          {style.fontSize}
        </span>
        <button
          type="button"
          title="Increase size"
          onClick={() => bumpSize(1)}
          className="grid h-full w-8 place-items-center rounded-r-xl text-slate-600 hover:bg-slate-100"
        >
          <Plus className="text-[15px]" />
        </button>
      </div>

      <Divider />

      <ToolBtn
        title="Bold"
        active={style.bold}
        onClick={() => patchStyle({ bold: !style.bold })}
      >
        <BoldIcon />
      </ToolBtn>
      <ToolBtn
        title="Italic"
        active={style.italic}
        onClick={() => patchStyle({ italic: !style.italic })}
      >
        <ItalicIcon />
      </ToolBtn>
      <ToolBtn
        title="Underline"
        active={style.underline}
        onClick={() => patchStyle({ underline: !style.underline })}
      >
        <UnderlineIcon />
      </ToolBtn>

      {/* text color */}
      <Popover
        align="center"
        trigger={(open) => (
          <span
            title="Text color"
            className={cn(
              "relative grid h-9 w-9 place-items-center rounded-xl transition-colors",
              open ? "bg-soft/20" : "hover:bg-slate-100",
            )}
          >
            <span className="text-[15px] font-semibold text-ink">A</span>
            <span
              className="absolute bottom-1.5 h-1 w-5 rounded-full"
              style={{ background: style.color ?? "#7C3AED" }}
            />
          </span>
        )}
      >
        {(close) => (
          <div className="flex items-center gap-1.5 p-1">
            {TEXT_COLORS.map((c) => (
              <button
                key={c}
                onClick={() => {
                  patchStyle({ color: c });
                  close();
                }}
                className={cn(
                  "h-7 w-7 rounded-full ring-2 ring-offset-2 transition-transform hover:scale-110",
                  style.color === c ? "ring-soft" : "ring-transparent",
                )}
                style={{ background: c }}
                title={c}
              />
            ))}
          </div>
        )}
      </Popover>

      <Divider />

      <ToolBtn
        title="Align left"
        active={style.align === "left"}
        onClick={() => setAlign("left")}
      >
        <AlignLeft />
      </ToolBtn>
      <ToolBtn
        title="Align center"
        active={style.align === "center"}
        onClick={() => setAlign("center")}
      >
        <AlignCenter />
      </ToolBtn>
      <ToolBtn
        title="Align right"
        active={style.align === "right"}
        onClick={() => setAlign("right")}
      >
        <AlignRight />
      </ToolBtn>

      <Divider />

      <ToolBtn
        title="Bullet list"
        disabled={!selectedCard}
        onClick={() => applyList("bullet")}
      >
        <ListBullet />
      </ToolBtn>
      <ToolBtn
        title="Numbered list"
        disabled={!selectedCard}
        onClick={() => applyList("number")}
      >
        <ListNumber />
      </ToolBtn>

      <Divider />

      {/* line spacing */}
      <Popover
        align="right"
        trigger={(open) => (
          <span
            title="Line spacing"
            className={cn(
              "flex h-9 items-center gap-1 rounded-xl px-2 transition-colors",
              open ? "bg-soft/20 text-brand-2" : "text-slate-600 hover:bg-slate-100",
            )}
          >
            <TextSpacing className="text-[17px]" />
            <ChevronDown className="text-[13px]" />
          </span>
        )}
      >
        {(close) => (
          <div className="min-w-[150px]">
            {LINE_HEIGHTS.map((lh) => (
              <button
                key={lh.value}
                onClick={() => {
                  patchStyle({ lineHeight: lh.value });
                  close();
                }}
                className={cn(
                  "flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm transition-colors hover:bg-slate-100",
                  style.lineHeight === lh.value && "text-brand-2",
                )}
              >
                {lh.label}
                <span className="text-xs text-slate-400">{lh.value}</span>
              </button>
            ))}
          </div>
        )}
      </Popover>
    </div>
  );
}
