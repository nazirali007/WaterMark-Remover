"use client";

import { useEffect, useRef, useState } from "react";
import { Dims, MediaKind, MIN_RECT, Mode, Rect } from "./types";

type Props = {
  src: string;
  mediaKind: MediaKind;
  mode: Mode;
  rects: Rect[];
  onRectsChange: (rects: Rect[]) => void;
  onDimsChange: (dims: Dims) => void;
};

type Box = { left: number; top: number; width: number; height: number };

export default function MediaPreview({
  src,
  mediaKind,
  mode,
  rects,
  onRectsChange,
  onDimsChange,
}: Props) {
  const elRef = useRef<HTMLVideoElement & HTMLImageElement>(null);
  const contRef = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<Rect | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(
    null
  );
  const [contentBox, setContentBox] = useState<Box>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
  });

  const measureContent = () => {
    const el = elRef.current;
    const cont = contRef.current;
    if (!el || !cont) return;
    const contR = cont.getBoundingClientRect();
    const nw =
      (el as HTMLVideoElement).videoWidth ||
      (el as HTMLImageElement).naturalWidth;
    const nh =
      (el as HTMLVideoElement).videoHeight ||
      (el as HTMLImageElement).naturalHeight;
    if (!nw || !nh || !contR.width || !contR.height) return;
    const contAspect = contR.width / contR.height;
    const mediaAspect = nw / nh;
    let width = contR.width;
    let height = contR.height;
    let left = 0;
    let top = 0;
    if (mediaAspect > contAspect) {
      height = contR.width / mediaAspect;
      top = (contR.height - height) / 2;
    } else {
      width = contR.height * mediaAspect;
      left = (contR.width - width) / 2;
    }
    setContentBox({ left, top, width, height });
  };

  useEffect(() => {
    measureContent();
    const cont = contRef.current;
    if (!cont) return;
    const ro = new ResizeObserver(measureContent);
    ro.observe(cont);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const getPoint = (e: React.PointerEvent) => {
    const r = (e.currentTarget as HTMLDivElement).getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
      y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)),
    };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (mode !== "area") return;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const p = getPoint(e);
    setDragStart(p);
    setDraft({ x: p.x, y: p.y, w: 0, h: 0 });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragStart || mode !== "area") return;
    const p = getPoint(e);
    setDraft({
      x: Math.min(dragStart.x, p.x),
      y: Math.min(dragStart.y, p.y),
      w: Math.abs(p.x - dragStart.x),
      h: Math.abs(p.y - dragStart.y),
    });
  };

  const onPointerUp = () => {
    setDragStart(null);
    if (draft && draft.w >= MIN_RECT && draft.h >= MIN_RECT) {
      onRectsChange([...rects, draft]);
    }
    setDraft(null);
  };

  const removeRect = (idx: number) => {
    onRectsChange(rects.filter((_, i) => i !== idx));
  };

  return (
    <div
      ref={contRef}
      className="relative rounded-2xl overflow-hidden bg-black aspect-video"
    >
      {mediaKind === "video" ? (
        <video
          ref={elRef}
          src={src}
          onLoadedMetadata={(e) => {
            const v = e.currentTarget;
            onDimsChange({ w: v.videoWidth, h: v.videoHeight });
            measureContent();
          }}
          controls
          className="absolute inset-0 w-full h-full object-contain"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={elRef}
          src={src}
          alt="preview"
          onLoad={(e) => {
            const img = e.currentTarget;
            onDimsChange({ w: img.naturalWidth, h: img.naturalHeight });
            measureContent();
          }}
          className="absolute inset-0 w-full h-full object-contain"
        />
      )}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        style={{
          position: "absolute",
          left: contentBox.left,
          top: contentBox.top,
          width: contentBox.width,
          height: contentBox.height,
        }}
        className={`${
          mode === "area" ? "cursor-crosshair" : "pointer-events-none"
        }`}
      >
        {mode === "area" &&
          rects.map((r, i) => (
            <div
              key={i}
              className="absolute border-2 border-fuchsia-400 bg-fuchsia-400/20 rounded-sm group"
              style={{
                left: `${r.x * 100}%`,
                top: `${r.y * 100}%`,
                width: `${r.w * 100}%`,
                height: `${r.h * 100}%`,
              }}
            >
              <div className="absolute -top-2 -right-2 flex items-center gap-1">
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    e.preventDefault();
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeRect(i);
                  }}
                  className="w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] leading-none flex items-center justify-center shadow hover:bg-rose-400"
                  aria-label="Remove box"
                >
                  ✕
                </button>
              </div>
              <div className="absolute -top-2 -left-2 rounded-full bg-fuchsia-500 text-white text-[10px] px-1.5 py-0.5 leading-none shadow">
                {i + 1}
              </div>
            </div>
          ))}
        {mode === "area" && draft && draft.w > 0 && draft.h > 0 && (
          <div
            className="absolute border-2 border-dashed border-fuchsia-300 bg-fuchsia-300/15 rounded-sm"
            style={{
              left: `${draft.x * 100}%`,
              top: `${draft.y * 100}%`,
              width: `${draft.w * 100}%`,
              height: `${draft.h * 100}%`,
            }}
          />
        )}
      </div>
    </div>
  );
}
