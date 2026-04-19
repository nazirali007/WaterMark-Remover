"use client";

type Props = {
  count: number;
  onClear: () => void;
};

export default function RectInfo({ count, onClear }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs text-white/70">
      <span>
        {count === 0
          ? "No boxes yet — drag on the preview to add one."
          : `${count} box${count > 1 ? "es" : ""} selected`}
      </span>
      {count > 0 && (
        <button
          type="button"
          onClick={onClear}
          className="btn-ghost !py-1 !px-2 !text-xs"
        >
          Clear all
        </button>
      )}
    </div>
  );
}
