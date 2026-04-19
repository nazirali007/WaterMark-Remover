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
    const bw = Math.max(2, bx1 - bx0);
    const bh = Math.max(2, by1 - by0);

    const padX = Math.max(3, Math.round(bw * 0.06));
    const padY = Math.max(3, Math.round(bh * 0.06));

    const lx = Math.max(1, bx0 - padX);
    const ly = Math.max(1, by0 - padY);
    const lx1 = Math.min(dims.w - 2, bx1 + padX);
    const ly1 = Math.min(dims.h - 2, by1 + padY);
    const lw = Math.max(4, lx1 - lx);
    const lh = Math.max(4, ly1 - ly);

    const isLast = i === rects.length - 1 && !appendFinal;
    const out = isLast ? "vout" : `v${i}`;

    parts.push(
      `[${inLabel}]delogo=x=${lx}:y=${ly}:w=${lw}:h=${lh}:show=0[${out}]`
    );
    inLabel = out;
  });

  if (appendFinal) parts.push(`[${inLabel}]${appendFinal}[vout]`);
  return parts.join(";");
}

export function buildVideoBlurFilterComplex(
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
    const w = Math.max(4, bx1 - bx0);
    const h = Math.max(4, by1 - by0);

    const maxDim = Math.max(w, h);
    const minCropDim = Math.min(w, h);
    const boxMaxLuma = Math.max(1, Math.floor(minCropDim / 2) - 1);
    const boxMaxChroma = Math.max(1, Math.floor(minCropDim / 4) - 1);
    const desired = Math.max(20, Math.round(maxDim / 2));
    const blurLR = Math.min(boxMaxLuma, desired);
    const blurCR = Math.min(boxMaxChroma, desired);
    const gblurSigma = Math.max(30, Math.round(maxDim / 2));

    const isLast = i === rects.length - 1 && !appendFinal;
    const out = isLast ? "vout" : `v${i}`;

    parts.push(`[${inLabel}]split=2[a${i}][b${i}]`);
    parts.push(
      `[b${i}]crop=${w}:${h}:${bx0}:${by0},` +
        `boxblur=lr=${blurLR}:cr=${blurCR}:lp=6:cp=6,` +
        `gblur=sigma=${gblurSigma}:steps=6,` +
        `gblur=sigma=${gblurSigma}:steps=6[p${i}]`
    );
    parts.push(`[a${i}][p${i}]overlay=${bx0}:${by0}[${out}]`);
    inLabel = out;
  });

  if (appendFinal) parts.push(`[${inLabel}]${appendFinal}[vout]`);
  return parts.join(";");
}
