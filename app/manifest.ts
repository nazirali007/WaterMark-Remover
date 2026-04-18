import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CleanFrame — Video & Image Watermark Remover",
    short_name: "CleanFrame",
    description:
      "Remove watermarks from videos and images instantly, right in your browser.",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0613",
    theme_color: "#0b0613",
    categories: ["utilities", "multimedia", "productivity"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
