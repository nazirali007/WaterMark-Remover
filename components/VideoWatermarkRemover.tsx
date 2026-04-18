"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

type Mode = "full" | "area";
type MediaKind = "video" | "image";
type Rect = { x: number; y: number; w: number; h: number };

const MIN_RECT = 0.008;
const EDGE_BAND = 4;
const EDGE_PAD = 2;

export default function VideoWatermarkRemover() {
  const ffmpegRef = useRef<FFmpeg | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loadingFfmpeg, setLoadingFfmpeg] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [mediaKind, setMediaKind] = useState<MediaKind>("video");
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [outputUrl, setOutputUrl] = useState<string>("");
  const [mode, setMode] = useState<Mode>("area");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<string>("");
  const [processing, setProcessing] = useState(false);
  const [rects, setRects] = useState<Rect[]>([]);
  const [draft, setDraft] = useState<Rect | null>(null);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(
    null
  );
  const [videoDims, setVideoDims] = useState<{ w: number; h: number } | null>(
    null
  );
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const loadFfmpeg = useCallback(async () => {
    if (ffmpegRef.current) return ffmpegRef.current;
    setLoadingFfmpeg(true);
    setStatus("Loading engine…");
    const ffmpeg = new FFmpeg();
    ffmpeg.on("progress", ({ progress }) => {
      setProgress(Math.max(0, Math.min(1, progress)));
    });
    ffmpeg.on("log", ({ message }) => {
      if (message) setStatus(message.slice(0, 120));
    });
    const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
    await ffmpeg.load({
      coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
      wasmURL: await toBlobURL(
        `${baseURL}/ffmpeg-core.wasm`,
        "application/wasm"
      ),
    });
    ffmpegRef.current = ffmpeg;
    setLoaded(true);
    setLoadingFfmpeg(false);
    setStatus("");
    return ffmpeg;
  }, []);

  const onFile = (f: File | null) => {
    if (!f) return;
    setFile(f);
    setOutputUrl("");
    setRects([]);
    setDraft(null);
    setProgress(0);
    setMediaKind(f.type.startsWith("image/") ? "image" : "video");
    const url = URL.createObjectURL(f);
    setVideoUrl(url);
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    onFile(e.target.files?.[0] ?? null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    onFile(e.dataTransfer.files?.[0] ?? null);
  };

  const handleMetadata = () => {
    const v = videoRef.current;
    if (!v) return;
    setVideoDims({ w: v.videoWidth, h: v.videoHeight });
  };

  const getPoint = (e: React.PointerEvent) => {
    const el = videoRef.current!;
    const r = el.getBoundingClientRect();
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
      setRects((prev) => [...prev, draft]);
    }
    setDraft(null);
  };

  const removeRect = (idx: number) => {
    setRects((prev) => prev.filter((_, i) => i !== idx));
  };

  const clearRects = () => setRects([]);

  const buildDelogoChain = (dims: { w: number; h: number }) => {
    const filters = rects
      .map((r) => {
        const x0 = Math.max(0, Math.round(r.x * dims.w) - EDGE_PAD);
        const y0 = Math.max(0, Math.round(r.y * dims.h) - EDGE_PAD);
        const x1 = Math.min(
          dims.w - 1,
          Math.round((r.x + r.w) * dims.w) + EDGE_PAD
        );
        const y1 = Math.min(
          dims.h - 1,
          Math.round((r.y + r.h) * dims.h) + EDGE_PAD
        );
        const w = Math.max(4, x1 - x0);
        const h = Math.max(4, y1 - y0);
        return `delogo=x=${x0}:y=${y0}:w=${w}:h=${h}:band=${EDGE_BAND}:show=0`;
      })
      .join(",");
    return filters;
  };

  const remove = async () => {
    if (!file) return;
    setProcessing(true);
    setOutputUrl("");
    setProgress(0);
    try {
      const ffmpeg = await loadFfmpeg();
      const ext =
        file.name.match(/\.[a-z0-9]+$/i)?.[0] ??
        (mediaKind === "image" ? ".png" : ".mp4");
      const inName = "input" + ext;
      const outName = mediaKind === "image" ? "output.png" : "output.mp4";
      setStatus("Reading file…");
      await ffmpeg.writeFile(inName, await fetchFile(file));

      let vf = "";
      if (mode === "area") {
        if (!rects.length || !videoDims) {
          setStatus("Draw at least one box over the watermark first.");
          setProcessing(false);
          return;
        }
        const chain = buildDelogoChain(videoDims);
        vf =
          mediaKind === "video"
            ? `${chain},hqdn3d=1.5:1.5:4:4`
            : chain;
      } else {
        vf = "hqdn3d=8:6:12:12,unsharp=5:5:0.8:5:5:0.0";
      }

      setStatus(
        mediaKind === "image" ? "Processing image…" : "Processing video…"
      );
      const args =
        mediaKind === "image"
          ? ["-i", inName, "-vf", vf, outName]
          : [
              "-i",
              inName,
              "-vf",
              vf,
              "-c:v",
              "libx264",
              "-preset",
              "veryfast",
              "-crf",
              "20",
              "-pix_fmt",
              "yuv420p",
              "-c:a",
              "copy",
              outName,
            ];
      await ffmpeg.exec(args);
      setStatus("Finalizing…");
      const data = (await ffmpeg.readFile(outName)) as Uint8Array;
      const blob = new Blob([new Uint8Array(data)], {
        type: mediaKind === "image" ? "image/png" : "video/mp4",
      });
      setOutputUrl(URL.createObjectURL(blob));
      setProgress(1);
      setStatus("Done!");
    } catch (err) {
      console.error(err);
      setStatus("Something went wrong. Try a different file.");
    } finally {
      setProcessing(false);
    }
  };

  const cancel = () => {
    const ffmpeg = ffmpegRef.current;
    if (ffmpeg && processing) {
      try {
        ffmpeg.terminate();
      } catch {}
      ffmpegRef.current = null;
      setLoaded(false);
      setProcessing(false);
      setProgress(0);
      setStatus("Cancelled.");
    }
  };

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl);
      if (outputUrl) URL.revokeObjectURL(outputUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="glass rounded-3xl p-5 sm:p-8">
      {!file && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className="cursor-pointer border-2 border-dashed border-white/20 hover:border-fuchsia-400/60 rounded-2xl p-10 sm:p-16 text-center transition-colors"
        >
          <div className="text-5xl mb-3">🎬🖼️</div>
          <p className="text-lg font-semibold">
            Drop your video or image here, or click to browse
          </p>
          <p className="text-white/60 text-sm mt-1">
            Videos (MP4, MOV, WebM, MKV) or images (PNG, JPG, WebP)
          </p>
          <input
            ref={inputRef}
            type="file"
            accept="video/*,image/*"
            hidden
            onChange={handleInput}
          />
        </div>
      )}

      {file && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-medium truncate max-w-xs sm:max-w-md">
                {file.name}
              </p>
              <p className="text-xs text-white/50">
                {(file.size / (1024 * 1024)).toFixed(1)} MB
                {videoDims && ` · ${videoDims.w}×${videoDims.h}`}
              </p>
            </div>
            <button
              className="btn-ghost"
              onClick={() => {
                setFile(null);
                setVideoUrl("");
                setOutputUrl("");
                setRects([]);
                setDraft(null);
              }}
            >
              Change video
            </button>
          </div>

          <div className="relative rounded-2xl overflow-hidden bg-black aspect-video">
            {mediaKind === "video" ? (
              <video
                ref={videoRef}
                src={videoUrl}
                onLoadedMetadata={handleMetadata}
                controls
                className="absolute inset-0 w-full h-full object-contain"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                ref={videoRef as unknown as React.RefObject<HTMLImageElement>}
                src={videoUrl}
                alt="preview"
                onLoad={(e) => {
                  const img = e.currentTarget;
                  setVideoDims({
                    w: img.naturalWidth,
                    h: img.naturalHeight,
                  });
                }}
                className="absolute inset-0 w-full h-full object-contain"
              />
            )}
            <div
              ref={overlayRef}
              onPointerDown={onPointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              style={mediaKind === "video" ? { bottom: "56px" } : undefined}
              className={`absolute left-0 right-0 top-0 ${
                mediaKind === "image" ? "bottom-0" : ""
              } ${mode === "area" ? "cursor-crosshair" : "pointer-events-none"}`}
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

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => setMode("area")}
              className={`rounded-2xl p-4 text-left border transition ${
                mode === "area"
                  ? "border-fuchsia-400 bg-fuchsia-400/10"
                  : "border-white/10 bg-white/5 hover:bg-white/10"
              }`}
            >
              <div className="font-semibold">🎯 Selected area</div>
              <p className="text-xs text-white/60 mt-1">
                Draw one or more boxes over every watermark on the {mediaKind}.
                Each box is reconstructed from neighboring pixels.
              </p>
            </button>
            <button
              onClick={() => {
                setMode("full");
                setDraft(null);
              }}
              className={`rounded-2xl p-4 text-left border transition ${
                mode === "full"
                  ? "border-fuchsia-400 bg-fuchsia-400/10"
                  : "border-white/10 bg-white/5 hover:bg-white/10"
              }`}
            >
              <div className="font-semibold">🧹 Whole frame cleanup</div>
              <p className="text-xs text-white/60 mt-1">
                Apply denoise + sharpen to soften watermarks across the entire{" "}
                {mediaKind}.
              </p>
            </button>
          </div>

          {mode === "area" && (
            <div className="flex flex-wrap items-center gap-2 text-xs text-white/70">
              <span>
                {rects.length === 0
                  ? "No boxes yet — drag on the preview to add one."
                  : `${rects.length} box${rects.length > 1 ? "es" : ""} selected`}
              </span>
              {rects.length > 0 && (
                <button
                  type="button"
                  onClick={clearRects}
                  className="btn-ghost !py-1 !px-2 !text-xs"
                >
                  Clear all
                </button>
              )}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              className="btn-primary"
              disabled={
                processing ||
                loadingFfmpeg ||
                (mode === "area" && rects.length === 0)
              }
              onClick={remove}
            >
              {processing ? "Removing…" : "✨ Remove Watermark"}
            </button>
            <button
              className="btn-ghost"
              disabled={!processing}
              onClick={cancel}
            >
              ✖ Cancel
            </button>
            {outputUrl && (
              <a
                className="btn-ghost"
                href={outputUrl}
                download={
                  mediaKind === "image" ? "cleaned.png" : "cleaned.mp4"
                }
              >
                ⬇️ Download result
              </a>
            )}
          </div>

          {(processing || progress > 0 || status) && (
            <div>
              <div className="relative h-5 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-fuchsia-500 to-rose-500 transition-all"
                  style={{ width: `${Math.round(progress * 100)}%` }}
                />
                <div className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold text-white drop-shadow">
                  {Math.round(progress * 100)}%
                </div>
              </div>
            </div>
          )}

          {outputUrl && (
            <div className="rounded-2xl overflow-hidden bg-black aspect-video">
              {mediaKind === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={outputUrl}
                  alt="cleaned"
                  className="w-full h-full object-contain"
                />
              ) : (
                <video
                  src={outputUrl}
                  controls
                  className="w-full h-full object-contain"
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
