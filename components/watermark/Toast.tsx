"use client";

import { useEffect } from "react";

export type ToastKind = "error" | "info" | "success";

export type ToastData = {
  id: number;
  kind: ToastKind;
  message: string;
};

type Props = {
  toasts: ToastData[];
  onDismiss: (id: number) => void;
};

const STYLES: Record<ToastKind, { ring: string; icon: string; label: string }> =
  {
    error: {
      ring: "ring-rose-400/40 bg-rose-500/15",
      icon: "⚠️",
      label: "Error",
    },
    info: {
      ring: "ring-sky-400/40 bg-sky-500/15",
      icon: "ℹ️",
      label: "Info",
    },
    success: {
      ring: "ring-emerald-400/40 bg-emerald-500/15",
      icon: "✅",
      label: "Success",
    },
  };

export default function Toast({ toasts, onDismiss }: Props) {
  return (
    <div
      aria-live="polite"
      className="fixed top-4 right-4 z-50 flex flex-col gap-2 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
    >
      {toasts.map((t) => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}

function ToastItem({
  toast,
  onDismiss,
}: {
  toast: ToastData;
  onDismiss: (id: number) => void;
}) {
  const s = STYLES[toast.kind];

  useEffect(() => {
    const t = setTimeout(() => onDismiss(toast.id), 5000);
    return () => clearTimeout(t);
  }, [toast.id, onDismiss]);

  return (
    <div
      role={toast.kind === "error" ? "alert" : "status"}
      className={`pointer-events-auto flex items-start gap-3 rounded-xl px-4 py-3 ring-1 backdrop-blur-md text-sm text-white shadow-lg ${s.ring} animate-[fadeIn_.2s_ease-out]`}
    >
      <span aria-hidden="true" className="text-lg leading-none mt-0.5">
        {s.icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold leading-snug">{s.label}</p>
        <p className="text-white/85 leading-snug mt-0.5 break-words">
          {toast.message}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss"
        className="text-white/60 hover:text-white transition"
      >
        ✕
      </button>
    </div>
  );
}
