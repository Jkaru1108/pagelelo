import { renderPageToCanvas } from "./canvas-render";
import { A4_PT, buildImagePdf, type PdfImage } from "./pdf";
import type { AppState } from "./store";
import { downloadBlob, slugify } from "./utils";

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(",")[1] ?? "";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("toBlob failed"))),
      type,
      quality,
    );
  });
}

type Project = Pick<
  AppState,
  "docTitle" | "sizeId" | "themeId" | "pages" | "defaultStyle"
>;

export function exportJSON(project: Project): void {
  const payload = {
    app: "Pagelelo",
    version: 1,
    exportedAt: new Date().toISOString(),
    ...project,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  downloadBlob(blob, `${slugify(project.docTitle)}.json`);
}

export async function exportPNG(project: Project): Promise<void> {
  const { pages, themeId, docTitle } = project;
  const slug = slugify(docTitle);
  for (let i = 0; i < pages.length; i++) {
    const canvas = renderPageToCanvas(pages[i], themeId, 3);
    const blob = await canvasToBlob(canvas, "image/png");
    const name =
      pages.length === 1 ? `${slug}.png` : `${slug}-page-${i + 1}.png`;
    downloadBlob(blob, name);
    // small stagger so browsers honour multiple downloads
    if (pages.length > 1) await new Promise((r) => setTimeout(r, 250));
  }
}

export async function exportPDF(project: Project): Promise<void> {
  const { pages, themeId, docTitle } = project;
  const images: PdfImage[] = pages.map((page) => {
    const canvas = renderPageToCanvas(page, themeId, 3);
    const jpeg = dataUrlToBytes(canvas.toDataURL("image/jpeg", 0.92));
    return { jpeg, width: canvas.width, height: canvas.height };
  });
  const blob = buildImagePdf(images, A4_PT.w, A4_PT.h);
  downloadBlob(blob, `${slugify(docTitle)}.pdf`);
}

export function printProject(project: Project): void {
  const { pages, themeId, docTitle } = project;
  const imgs = pages.map((p) =>
    renderPageToCanvas(p, themeId, 2).toDataURL("image/png"),
  );

  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.position = "fixed";
  iframe.style.right = "0";
  iframe.style.bottom = "0";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "0";
  document.body.appendChild(iframe);

  const doc = iframe.contentWindow?.document;
  if (!doc) return;

  doc.open();
  doc.write(
    `<!doctype html><html><head><title>${docTitle}</title>` +
      `<style>@page{size:A4;margin:0}*{margin:0;padding:0}` +
      `img{display:block;width:210mm;height:297mm;page-break-after:always;object-fit:contain}</style>` +
      `</head><body>${imgs.map((s) => `<img src="${s}"/>`).join("")}</body></html>`,
  );
  doc.close();

  window.setTimeout(() => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    window.setTimeout(() => iframe.remove(), 1500);
  }, 400);
}
