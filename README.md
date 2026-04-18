# CleanFrame

A private, in-browser **video & image** watermark remover built with **Next.js + TypeScript + Tailwind** and **ffmpeg.wasm**. No uploads — your media never leaves your device.

## Features
- Drag & drop or click-to-upload any video
- Built-in preview player
- Two removal modes:
  - **Selected area** — draw a box over the watermark (uses `delogo` filter)
  - **Whole video cleanup** — softens watermarks across the frame (denoise + sharpen)
- Progress bar + download button
- Fully responsive, works on mobile, tablet, and desktop

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Notes
- The app sets `Cross-Origin-Opener-Policy` and `Cross-Origin-Embedder-Policy` headers so ffmpeg.wasm can use `SharedArrayBuffer`.
- First run downloads the ffmpeg core (~30 MB) from unpkg and caches it.
- `delogo` works best on small, static watermarks with a reasonably clean background behind them.
