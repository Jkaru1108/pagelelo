/**
 * Minimal, dependency-free PDF writer that embeds one JPEG image per page.
 * Each image fills an A4 MediaBox. This keeps the bundle lean (no jsPDF) while
 * producing a real, valid, multi-page .pdf file entirely on the client.
 */

export interface PdfImage {
  jpeg: Uint8Array;
  width: number;
  height: number;
}

function strBytes(s: string): Uint8Array {
  const a = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i) & 0xff;
  return a;
}

function concat(chunks: Uint8Array[]): Uint8Array {
  let len = 0;
  for (const c of chunks) len += c.length;
  const out = new Uint8Array(len);
  let o = 0;
  for (const c of chunks) {
    out.set(c, o);
    o += c.length;
  }
  return out;
}

export function buildImagePdf(
  images: PdfImage[],
  pageWpt: number,
  pageHpt: number,
): Blob {
  const chunks: Uint8Array[] = [];
  let offset = 0;
  const offsets: number[] = [];

  const push = (bytes: Uint8Array) => {
    chunks.push(bytes);
    offset += bytes.length;
  };
  const pushStr = (s: string) => push(strBytes(s));

  pushStr("%PDF-1.4\n%\xff\xff\xff\xff\n");

  const n = images.length;
  const pageNums: number[] = [];
  const contentNums: number[] = [];
  const imageNums: number[] = [];
  let next = 3;
  for (let i = 0; i < n; i++) {
    pageNums.push(next++);
    contentNums.push(next++);
    imageNums.push(next++);
  }
  const totalObjs = 2 + 3 * n;

  const writeObj = (num: number, body: string, stream?: Uint8Array) => {
    offsets[num] = offset;
    pushStr(`${num} 0 obj\n`);
    pushStr(body);
    if (stream) {
      pushStr("\nstream\n");
      push(stream);
      pushStr("\nendstream");
    }
    pushStr("\nendobj\n");
  };

  writeObj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  const kids = pageNums.map((p) => `${p} 0 R`).join(" ");
  writeObj(2, `<< /Type /Pages /Count ${n} /Kids [${kids}] >>`);

  const w = pageWpt.toFixed(2);
  const h = pageHpt.toFixed(2);
  for (let i = 0; i < n; i++) {
    const img = images[i];
    writeObj(
      pageNums[i],
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] ` +
        `/Resources << /XObject << /Im0 ${imageNums[i]} 0 R >> >> ` +
        `/Contents ${contentNums[i]} 0 R >>`,
    );
    const content = `q\n${w} 0 0 ${h} 0 0 cm\n/Im0 Do\nQ\n`;
    const cbytes = strBytes(content);
    writeObj(contentNums[i], `<< /Length ${cbytes.length} >>`, cbytes);
    writeObj(
      imageNums[i],
      `<< /Type /XObject /Subtype /Image /Width ${img.width} ` +
        `/Height ${img.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 ` +
        `/Filter /DCTDecode /Length ${img.jpeg.length} >>`,
      img.jpeg,
    );
  }

  const xrefOffset = offset;
  const count = totalObjs + 1;
  pushStr(`xref\n0 ${count}\n`);
  pushStr("0000000000 65535 f \n");
  for (let num = 1; num < count; num++) {
    const off = offsets[num] ?? 0;
    pushStr(`${String(off).padStart(10, "0")} 00000 n \n`);
  }
  pushStr(
    `trailer\n<< /Size ${count} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`,
  );

  return new Blob([concat(chunks) as BlobPart], { type: "application/pdf" });
}

/** A4 dimensions in PDF points (72dpi). */
export const A4_PT = { w: 595.28, h: 841.89 } as const;
