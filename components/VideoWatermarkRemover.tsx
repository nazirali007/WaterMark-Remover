"use client";

import { useEffect, useState } from "react";
import { fetchFile } from "@ffmpeg/util";
import ActionBar from "./watermark/ActionBar";
import DropZone from "./watermark/DropZone";
import MediaPreview from "./watermark/MediaPreview";
import ModeSelector from "./watermark/ModeSelector";
import ProgressBar from "./watermark/ProgressBar";
import RectInfo from "./watermark/RectInfo";
import ResultPreview from "./watermark/ResultPreview";
import { buildAreaFilterComplex } from "./watermark/filters";
import { Dims, MediaKind, Mode, Rect } from "./watermark/types";
import { useFfmpeg } from "./watermark/useFfmpeg";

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

  const { load, terminate, loading, resetLog, getLogTail, logBufRef } =
    useFfmpeg({
      onProgress: setProgress,
      onLog: (msg) => setStatus(msg.slice(0, 120)),
    });

  const onFile = (f: File | null) => {
    if (!f) return;
    setFile(f);
    setOutputUrl("");
    setRects([]);
    setProgress(0);
    setMediaKind(f.type.startsWith("image/") ? "image" : "video");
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
          setStatus("Draw at least one box over the watermark first.");
          setProcessing(false);
          return;
        }
        useComplex = true;
        fc = buildAreaFilterComplex(
          rects,
          videoDims,
          mediaKind === "video" ? "hqdn3d=1.5:1.5:4:4" : undefined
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
    } catch (err) {
      console.error(err);
      const msg = err instanceof Error ? err.message : String(err);
      setStatus(`Failed: ${msg.slice(0, 140)}`);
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
    </div>
  );
}
