"use client";

import { useRef } from "react";

type Props = {
  onFile: (file: File | null) => void;
};

export default function DropZone({ onFile }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        onFile(e.dataTransfer.files?.[0] ?? null);
      }}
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
        onChange={(e) => onFile(e.target.files?.[0] ?? null)}
      />
    </div>
  );
}
