"use client";

import { MediaKind } from "./types";

type Props = {
  processing: boolean;
  disabled: boolean;
  outputUrl: string;
  mediaKind: MediaKind;
  onRemove: () => void;
  onCancel: () => void;
};

export default function ActionBar({
  processing,
  disabled,
  outputUrl,
  mediaKind,
  onRemove,
  onCancel,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button className="btn-primary" disabled={disabled} onClick={onRemove}>
        {processing ? "Removing…" : "✨ Remove Watermark"}
      </button>
      <button className="btn-ghost" disabled={!processing} onClick={onCancel}>
        ✖ Cancel
      </button>
      {outputUrl && (
        <a
          className="btn-ghost"
          href={outputUrl}
          download={mediaKind === "image" ? "cleaned.png" : "cleaned.mp4"}
        >
          ⬇️ Download result
        </a>
      )}
    </div>
  );
}
