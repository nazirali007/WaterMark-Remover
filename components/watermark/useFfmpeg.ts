"use client";

import { useCallback, useRef, useState } from "react";
import { FFmpeg } from "@ffmpeg/ffmpeg";
import { toBlobURL } from "@ffmpeg/util";

type Handlers = {
  onProgress?: (p: number) => void;
  onLog?: (msg: string) => void;
};

export function useFfmpeg(handlers: Handlers = {}) {
  const ffmpegRef = useRef<FFmpeg | null>(null);
  const logBufRef = useRef<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (ffmpegRef.current) return ffmpegRef.current;
    setLoading(true);
    const ffmpeg = new FFmpeg();
    ffmpeg.on("progress", ({ progress }) => {
      handlers.onProgress?.(Math.max(0, Math.min(1, progress)));
    });
    ffmpeg.on("log", ({ message }) => {
      if (!message) return;
      logBufRef.current.push(message);
      if (logBufRef.current.length > 80) logBufRef.current.shift();
      handlers.onLog?.(message);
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
    setLoading(false);
    return ffmpeg;
  }, [handlers]);

  const terminate = useCallback(() => {
    const ffmpeg = ffmpegRef.current;
    if (!ffmpeg) return;
    try {
      ffmpeg.terminate();
    } catch {}
    ffmpegRef.current = null;
    setLoaded(false);
  }, []);

  const resetLog = useCallback(() => {
    logBufRef.current = [];
  }, []);

  const getLogTail = useCallback((n = 3) => {
    const errLines = logBufRef.current.filter((l) =>
      /error|invalid|no such|failed|unable|unknown/i.test(l)
    );
    const pick = (errLines.length ? errLines : logBufRef.current).slice(-n);
    return pick.join(" | ");
  }, []);

  return {
    ffmpegRef,
    load,
    terminate,
    resetLog,
    getLogTail,
    logBufRef,
    loaded,
    loading,
  };
}
