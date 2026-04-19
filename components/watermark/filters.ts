import { Dims, Rect } from "./types";

export function buildAreaFilterComplex(
  rects: Rect[],
  dims: Dims,
  appendFinal?: string
): string {
  const parts: string[] = [];
  let inLabel = "0:v";
  rects.forEach((r, i) => {
    const bx0 = Math.max(0, Math.round(r.x * dims.w));
    const by0 = Math.max(0, Math.round(r.y * dims.h));
    const bx1 = Math.min(dims.w, Math.round((r.x + r.w) * dims.w));
    const by1 = Math.min(dims.h, Math.round((r.y + r.h) * dims.h));
    const bw = bx1 - bx0;
    const bh = by1 - by0;
    const expandX = Math.max(20, Math.round(bw * 0.25));
    const expandY = Math.max(20, Math.round(bh * 0.25));
    const x0 = Math.max(0, bx0 - expandX);
    const y0 = Math.max(0, by0 - expandY);
    const x1 = Math.min(dims.w, bx1 + expandX);
    const y1 = Math.min(dims.h, by1 + expandY);
    const w = Math.max(4, x1 - x0);
    const h = Math.max(4, y1 - y0);
    const blurR = Math.max(
      15,
      Math.min(40, Math.round(Math.max(bw, bh) / 3))
    );
    const isLast = i === rects.length - 1 && !appendFinal;
    const out = isLast ? "vout" : `v${i}`;
    parts.push(`[${inLabel}]split=2[a${i}][b${i}]`);
    parts.push(
      `[b${i}]crop=${w}:${h}:${x0}:${y0},` +
        `boxblur=lr=${blurR}:cr=${blurR}:lp=3:cp=3[p${i}]`
    );
    parts.push(`[a${i}][p${i}]overlay=${x0}:${y0}[${out}]`);
    inLabel = out;
  });
  if (appendFinal) parts.push(`[${inLabel}]${appendFinal}[vout]`);
  return parts.join(";");
}
