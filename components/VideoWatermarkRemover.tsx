"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchFile } from "@ffmpeg/util";
import ActionBar from "./watermark/ActionBar";
import DropZone from "./watermark/DropZone";
import MediaPreview from "./watermark/MediaPreview";
import ModeSelector from "./watermark/ModeSelector";
import ProgressBar from "./watermark/ProgressBar";
import RectInfo from "./watermark/RectInfo";
import ResultPreview from "./watermark/ResultPreview";
import Toast, { ToastData, ToastKind } from "./watermark/Toast";
import { buildAreaFilterComplex } from "./watermark/filters";
import { Dims, MediaKind, Mode, Rect } from "./watermark/types";
import { useFfmpeg } from "./watermark/useFfmpeg";

const MAX_FILE_MB = 500;

function friendlyError(err: unknown, mediaKind: MediaKind): string {
  const raw = err instanceof Error ? err.message : String(err);
  const low = raw.toLowerCase();
  if (low.includes("sharedarraybuffer"))
    return "Your browser blocked the processor. Please reload the page and try again.";
  if (low.includes("out of memory") || low.includes("memory"))
    return "This file is too large for your device. Try a smaller or shorter file.";
  if (low.includes("invalid data") || low.includes("moov"))
    return "We couldn't read this file. It may be corrupted or in an unsupported format.";
  if (low.includes("no such file"))
    return "Something went wrong loading your file. Please try again.";
  if (low.includes("aborted") || low.includes("cancelled"))
    return "Processing was cancelled.";
  return mediaKind === "image"
    ? "We couldn't process this image. Please try another file."
    : "We couldn't process this video. Please try another file.";
}

export default function VideoWatermarkRemover() {
  const [file, setFile] = useState<File | null>(null);
  const [mediaKind, setMediaKind] = useState<MediaKind>("video");
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [outputUrl, setOutputUrl] = useState<string>("");
  const [mode, setMode] = useState<Mode>("area");
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<string>("");
  const [processing, setProcessing] = useState(false);
  const [rects, setRects] = useState<Rect[]>([]);
  const [videoDims, setVideoDims] = useState<Dims | null>(null);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  const pushToast = useCallback((kind: ToastKind, message: string) => {
    setToasts((prev) => [...prev, { id: Date.now() + Math.random(), kind, message }]);
  }, []);
  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const { load, terminate, loading, resetLog, getLogTail, logBufRef } =
    useFfmpeg({
      onProgress: setProgress,
      onLog: (msg) => setStatus(msg.slice(0, 120)),
    });

  const onFile = (f: File | null) => {
    if (!f) return;
    const isImage = f.type.startsWith("image/");
    const isVideo = f.type.startsWith("video/");
    if (!isImage && !isVideo) {
      pushToast(
        "error",
        "Unsupported file. Please upload a video (MP4, MOV, WebM, MKV) or image (PNG, JPG, WebP)."
      );
      return;
    }
    if (f.size > MAX_FILE_MB * 1024 * 1024) {
      pushToast(
        "error",
        `This file is too large. Please keep it under ${MAX_FILE_MB} MB.`
      );
      return;
    }
    setFile(f);
    setOutputUrl("");
    setRects([]);
    setProgress(0);
    setMediaKind(isImage ? "image" : "video");
    setVideoUrl(URL.createObjectURL(f));
  };

  const remove = async () => {
    if (!file) return;
    setProcessing(true);
    setOutputUrl("");
    setProgress(0);
    resetLog();
    try {
      const ffmpeg = await load();
      const ext =
        file.name.match(/\.[a-z0-9]+$/i)?.[0] ??
        (mediaKind === "image" ? ".png" : ".mp4");
      const inName = "input" + ext;
      const outName = mediaKind === "image" ? "output.png" : "output.mp4";
      setStatus("Reading file…");
      await ffmpeg.writeFile(inName, await fetchFile(file));

      let useComplex = false;
      let vf = "";
      let fc = "";
      if (mode === "area") {
        if (!rects.length || !videoDims) {
          pushToast(
            "error",
            "Please draw at least one box over the watermark before removing."
          );
          setStatus("");
          setProcessing(false);
          return;
        }
        useComplex = true;
        fc = buildAreaFilterComplex(
          rects,
          videoDims,
          mediaKind === "video"
            ? "hqdn3d=3:2:6:6,unsharp=3:3:0.4:3:3:0.0"
            : "smartblur=lr=1.0:ls=-0.4:lt=10"
        );
      } else {
        vf = "hqdn3d=8:6:12:12,unsharp=5:5:0.8:5:5:0.0";
      }

      setStatus(
        mediaKind === "image" ? "Processing image…" : "Processing video…"
      );
      const videoIn = useComplex
        ? ["-filter_complex", fc, "-map", "[vout]"]
        : ["-map", "0:v:0", "-vf", vf];
      const args =
        mediaKind === "image"
          ? ["-i", inName, ...videoIn, outName]
          : [
              "-i",
              inName,
              ...videoIn,
              "-map",
              "0:a:0?",
              "-c:v",
              "libx264",
              "-preset",
              "veryfast",
              "-crf",
              "20",
              "-pix_fmt",
              "yuv420p",
              "-c:a",
              "aac",
              "-b:a",
              "128k",
              outName,
            ];
      const code = await ffmpeg.exec(args);
      if (code !== 0) {
        console.error("ffmpeg log tail:\n" + logBufRef.current.join("\n"));
        throw new Error(`ffmpeg failed (code ${code}): ${getLogTail()}`);
      }
      setStatus("Finalizing…");
      const data = (await ffmpeg.readFile(outName)) as Uint8Array;
      const blob = new Blob([new Uint8Array(data)], {
        type: mediaKind === "image" ? "image/png" : "video/mp4",
      });
      setOutputUrl(URL.createObjectURL(blob));
      setProgress(1);
      setStatus("Done!");
      pushToast(
        "success",
        mediaKind === "image"
          ? "Your image is ready. You can preview and download it below."
          : "Your video is ready. You can preview and download it below."
      );
    } catch (err) {
      console.error(err);
      const message = friendlyError(err, mediaKind);
      setStatus(message);
      pushToast("error", message);
    } finally {
      setProcessing(false);
    }
  };

  const cancel = () => {
    if (!processing) return;
    terminate();
    setProcessing(false);
    setProgress(0);
    setStatus("Cancelled.");
    pushToast("info", "Processing cancelled.");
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
      {!file && <DropZone onFile={onFile} />}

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
              }}
            >
              Change video
            </button>
          </div>

          <MediaPreview
            src={videoUrl}
            mediaKind={mediaKind}
            mode={mode}
            rects={rects}
            onRectsChange={setRects}
            onDimsChange={setVideoDims}
          />

          <ModeSelector
            mode={mode}
            mediaKind={mediaKind}
            onChange={setMode}
          />

          {mode === "area" && (
            <RectInfo count={rects.length} onClear={() => setRects([])} />
          )}

          <ActionBar
            processing={processing}
            disabled={
              processing || loading || (mode === "area" && rects.length === 0)
            }
            outputUrl={outputUrl}
            mediaKind={mediaKind}
            onRemove={remove}
            onCancel={cancel}
          />

          {(processing || progress > 0 || status) && (
            <ProgressBar progress={progress} />
          )}

          {outputUrl && <ResultPreview url={outputUrl} mediaKind={mediaKind} />}
        </div>
      )}

      <Toast toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
