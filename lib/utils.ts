export type ClassValue = string | number | false | null | undefined;

/** Tiny classNames joiner (keeps the bundle free of clsx). */
export function cn(...classes: ClassValue[]): string {
  return classes.filter(Boolean).join(" ");
}

export function uid(prefix = "id"): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function round(value: number, decimals = 2): number {
  const f = 10 ** decimals;
  return Math.round(value * f) / f;
}

/** Millimetres -> CSS pixels at 96dpi (1in = 25.4mm). */
export function mmToPx(mm: number): number {
  return (mm / 25.4) * 96;
}

export function pxToMm(px: number): number {
  return (px / 96) * 25.4;
}

/** Trigger a client-side download for a Blob or data URL. */
export function downloadBlob(data: Blob | string, filename: string): void {
  const url = typeof data === "string" ? data : URL.createObjectURL(data);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  if (typeof data !== "string") {
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

export function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "pagelelo"
  );
}
