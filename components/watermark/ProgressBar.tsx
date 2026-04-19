"use client";

type Props = { progress: number };

export default function ProgressBar({ progress }: Props) {
  const pct = Math.round(progress * 100);
  return (
    <div className="relative h-5 rounded-full bg-white/10 overflow-hidden">
      <div
        className="absolute inset-y-0 left-0 bg-gradient-to-r from-fuchsia-500 to-rose-500 transition-all"
        style={{ width: `${pct}%` }}
      />
      <div className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold text-white drop-shadow">
        {pct}%
      </div>
    </div>
  );
}
