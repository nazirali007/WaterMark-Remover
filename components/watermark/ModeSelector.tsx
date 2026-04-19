"use client";

import { MediaKind, Mode } from "./types";

type Props = {
  mode: Mode;
  mediaKind: MediaKind;
  onChange: (mode: Mode) => void;
};

export default function ModeSelector({ mode, mediaKind, onChange }: Props) {
  const card = (active: boolean) =>
    `rounded-2xl p-4 text-left border transition ${
      active
        ? "border-fuchsia-400 bg-fuchsia-400/10"
        : "border-white/10 bg-white/5 hover:bg-white/10"
    }`;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <button onClick={() => onChange("area")} className={card(mode === "area")}>
        <div className="font-semibold">🎯 Selected area</div>
        <p className="text-xs text-white/60 mt-1">
          Draw one or more boxes over every watermark on the {mediaKind}. Each
          box is reconstructed from neighboring pixels.
        </p>
      </button>
      <button onClick={() => onChange("full")} className={card(mode === "full")}>
        <div className="font-semibold">🧹 Whole frame cleanup</div>
        <p className="text-xs text-white/60 mt-1">
          Apply denoise + sharpen to soften watermarks across the entire{" "}
          {mediaKind}.
        </p>
      </button>
    </div>
  );
}
