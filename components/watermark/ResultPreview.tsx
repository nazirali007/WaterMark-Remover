"use client";

import { MediaKind } from "./types";

type Props = {
  url: string;
  mediaKind: MediaKind;
};

export default function ResultPreview({ url, mediaKind }: Props) {
  return (
    <div className="rounded-2xl overflow-hidden bg-black aspect-video">
      {mediaKind === "image" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="cleaned" className="w-full h-full object-contain" />
      ) : (
        <video src={url} controls className="w-full h-full object-contain" />
      )}
    </div>
  );
}
