import type { Metadata } from "next";
import VideoWatermarkRemover from "@/components/VideoWatermarkRemover";

export const metadata: Metadata = {
  title: "Free Online Video & Image Watermark Remover",
  description:
    "Remove watermarks from videos and images for free, right in your browser. Private, instant, no sign-up. Works on MP4, MOV, WebM, MKV, PNG, JPG, WebP.",
  alternates: { canonical: "/" },
};

const features = [
  {
    icon: "🔒",
    t: "Private by design",
    d: "Everything runs locally with FFmpeg.wasm. Your video or image never leaves your device — no upload, no server, no tracking.",
  },
  {
    icon: "🎯",
    t: "Flexible tools",
    d: "Remove watermarks from the full frame, or draw multiple boxes over every logo, timestamp or sticker you want gone.",
  },
  {
    icon: "⚡",
    t: "Instant & free",
    d: "No sign-up, no queues, no subscriptions, and no extra watermarks added to the output. Download results in seconds.",
  },
];

const howToSteps = [
  {
    name: "Upload your video or image",
    text: "Drop your MP4, MOV, WebM, MKV, PNG, JPG or WebP file onto the uploader — or click to browse.",
  },
  {
    name: "Select the watermark area",
    text: "Drag one or more boxes over each watermark, logo, or timestamp. CleanFrame supports multi-area selection in a single pass.",
  },
  {
    name: "Remove the watermark",
    text: "Click Remove Watermark. CleanFrame reconstructs the pixels behind each box using edge-aware interpolation and temporal denoising.",
  },
  {
    name: "Download the clean result",
    text: "Preview the cleaned file and download the MP4 or PNG instantly. Nothing is uploaded — processing happens entirely in your browser.",
  },
];

const faqs = [
  {
    q: "Is CleanFrame really free?",
    a: "Yes. CleanFrame is 100% free to use with no sign-up, no subscription, and no per-file limits. It does not add a watermark to your output either.",
  },
  {
    q: "Is my video or image uploaded to a server?",
    a: "No. All processing happens locally in your browser using FFmpeg compiled to WebAssembly. Your files never leave your device.",
  },
  {
    q: "Which video and image formats are supported?",
    a: "Videos: MP4, MOV, WebM, MKV. Images: PNG, JPG/JPEG, WebP. Output is MP4 (H.264) for videos and PNG for images.",
  },
  {
    q: "Can I remove multiple watermarks at once?",
    a: "Yes. In Selected Area mode you can draw as many boxes as you want — over a logo, a timestamp, a channel name and a sticker — and CleanFrame removes them all in a single pass.",
  },
  {
    q: "How accurate is the watermark removal?",
    a: "CleanFrame uses FFmpeg's delogo filter with a soft edge band and slight padding so the repaired area blends with the surrounding pixels. For videos, a light temporal denoise helps reconstruct the background behind the watermark from neighboring frames.",
  },
  {
    q: "Does CleanFrame work on mobile?",
    a: "Yes, it works in any modern browser that supports WebAssembly and SharedArrayBuffer, including Chrome, Edge, Firefox and Safari on desktop and mobile.",
  },
  {
    q: "Will the output have reduced quality?",
    a: "CleanFrame re-encodes video with H.264 at CRF 20 using the veryfast preset, which preserves quality close to the source. Images are exported as lossless PNG.",
  },
];

export default function Home() {
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const howToJsonLd = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to remove a watermark from a video or image",
    description:
      "Use CleanFrame to remove watermarks from videos and images in your browser — private, free, and instant.",
    totalTime: "PT1M",
    supply: [{ "@type": "HowToSupply", name: "A video or image file" }],
    tool: [{ "@type": "HowToTool", name: "A modern browser" }],
    step: howToSteps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  };

  return (
    <main
      id="main"
      className="min-h-screen px-3 sm:px-6 lg:px-10 py-6 sm:py-14"
    >
      <a
        href="#tool"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:bg-white focus:text-black focus:px-3 focus:py-1 focus:rounded"
      >
        Skip to watermark remover
      </a>

      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8 sm:mb-14 fade-up">
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full glass text-[11px] sm:text-sm mb-4 sm:mb-6">
            <span
              className="relative flex h-2 w-2"
              aria-hidden="true"
            >
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400/70 animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span className="hidden xs:inline">100% in-browser · </span>
            your files never leave your device
          </div>
          <h1 className="text-[2.5rem] leading-[1.05] sm:text-6xl lg:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-300 via-pink-300 to-amber-200 drop-shadow-[0_6px_30px_rgba(236,72,153,0.25)] text-balance">
            CleanFrame
          </h1>
          <p className="mt-2 sm:mt-3 text-[10px] sm:text-sm uppercase tracking-[0.25em] sm:tracking-[0.3em] text-white/60">
            Free Video &amp; Image Watermark Remover
          </p>
          <p className="mt-4 sm:mt-5 text-sm sm:text-lg text-white/75 max-w-2xl mx-auto leading-relaxed px-2 text-balance">
            Remove watermarks, logos, and timestamps from videos and images in
            seconds — right in your browser. Private, free, and no sign-up
            required.
          </p>
          <div className="mt-5 sm:mt-6 flex flex-wrap justify-center gap-1.5 sm:gap-2 px-2">
            <span className="chip">🔒 Private</span>
            <span className="chip">⚡ Instant</span>
            <span className="chip">🆓 Free</span>
            <span className="chip">🚫 No sign-up</span>
            <span className="chip">📱 Mobile ready</span>
          </div>
        </header>

        <section id="tool" aria-labelledby="tool-heading" className="fade-up">
          <h2 id="tool-heading" className="sr-only">
            Watermark remover tool
          </h2>
          <VideoWatermarkRemover />
        </section>

        <section aria-labelledby="features-heading" className="mt-12 sm:mt-20">
          <div className="text-center mb-6 sm:mb-10">
            <span className="label-badge">✨ Why CleanFrame</span>
            <h2
              id="features-heading"
              className="mt-3 sm:mt-4 text-2xl sm:text-4xl font-bold tracking-tight text-balance"
            >
              Built to feel effortless
            </h2>
            <p className="mt-2 text-white/60 max-w-xl mx-auto text-sm sm:text-base">
              Privacy-first, lightning fast, and honestly free. No catch.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {features.map((f) => (
              <article
                key={f.t}
                className="glass glass-hover rounded-2xl p-5 sm:p-6"
              >
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-fuchsia-500/30 to-rose-500/20 flex items-center justify-center text-2xl ring-1 ring-white/10">
                  <span aria-hidden="true">{f.icon}</span>
                </div>
                <h3 className="mt-4 font-semibold text-white text-lg">{f.t}</h3>
                <p className="text-white/70 text-sm mt-1.5 leading-relaxed">
                  {f.d}
                </p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="how-heading" className="mt-12 sm:mt-20">
          <div className="text-center mb-6 sm:mb-10">
            <span className="label-badge">📘 How it works</span>
            <h2
              id="how-heading"
              className="mt-3 sm:mt-4 text-2xl sm:text-4xl font-bold tracking-tight text-balance"
            >
              Four simple steps
            </h2>
            <p className="mt-2 text-white/60 max-w-xl mx-auto text-sm sm:text-base">
              From upload to clean download in under a minute.
            </p>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 list-none p-0 mt-3 sm:mt-0">
            {howToSteps.map((s, i) => (
              <li
                key={s.name}
                className="glass glass-hover rounded-2xl p-5 sm:p-6 relative"
              >
                <div className="absolute -top-3 -left-3 h-9 w-9 rounded-full bg-gradient-to-br from-fuchsia-500 to-rose-500 flex items-center justify-center text-sm font-bold text-white shadow-lg shadow-fuchsia-500/30">
                  {i + 1}
                </div>
                <h3 className="font-semibold text-white mt-1 leading-snug">
                  {s.name}
                </h3>
                <p className="text-white/70 text-sm mt-2 leading-relaxed">
                  {s.text}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="faq-heading" className="mt-12 sm:mt-20">
          <div className="text-center mb-6 sm:mb-10">
            <span className="label-badge">❓ FAQ</span>
            <h2
              id="faq-heading"
              className="mt-3 sm:mt-4 text-2xl sm:text-4xl font-bold tracking-tight text-balance"
            >
              Frequently asked questions
            </h2>
          </div>
          <div className="space-y-3 max-w-3xl mx-auto">
            {faqs.map((f) => (
              <details
                key={f.q}
                className="glass glass-hover rounded-2xl px-5 py-4 group"
              >
                <summary className="font-semibold cursor-pointer list-none flex items-center justify-between gap-3">
                  <span>{f.q}</span>
                  <span
                    aria-hidden="true"
                    className="shrink-0 h-6 w-6 rounded-full bg-white/10 text-white/80 flex items-center justify-center text-xs group-open:rotate-180 group-open:bg-fuchsia-500/30 transition"
                  >
                    ▾
                  </span>
                </summary>
                <p className="text-white/70 text-sm mt-3 leading-relaxed">
                  {f.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="cta-heading"
          className="mt-12 sm:mt-20 relative overflow-hidden glass rounded-3xl p-6 sm:p-12 text-center"
        >
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 opacity-70 dropzone-halo"
          />
          <h2
            id="cta-heading"
            className="text-2xl sm:text-3xl font-bold tracking-tight"
          >
            Ready to clean up your footage?
          </h2>
          <p className="mt-2 text-white/70 text-sm sm:text-base max-w-xl mx-auto">
            No account, no upload, no watermark. Just drop a file and you&apos;re
            done.
          </p>
          <a href="#tool" className="btn-primary mt-6">
            ✨ Try CleanFrame now
          </a>
        </section>

        <footer className="mt-16 pt-8 border-t border-white/5 text-center text-sm text-white/70">
          <div className="flex flex-col items-center gap-1.5">
            <p className="tracking-wide text-sm">
              🚀 Built with passion &amp; pixels
            </p>
            <p className="text-white/40 text-xs">
              Crafted for speed ⚡ &amp; smooth experience
            </p>
            <p className="text-white/40 text-xs mt-2">
              © {new Date().getFullYear()} CleanFrame. All rights reserved.
            </p>
          </div>
        </footer>
      </div>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
    </main>
  );
}
