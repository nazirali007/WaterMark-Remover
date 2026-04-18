import VideoWatermarkRemover from "@/components/VideoWatermarkRemover";

export default function Home() {
  return (
    <main className="min-h-screen px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-10 sm:mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass text-xs sm:text-sm mb-5">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            100% in-browser · your video never leaves your device
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-fuchsia-300 via-pink-300 to-amber-200">
            CleanFrame
          </h1>
          <p className="mt-2 text-sm uppercase tracking-[0.2em] text-white/60">
            Video &amp; Image Watermark Remover
          </p>
          <p className="mt-4 text-base sm:text-lg text-white/70 max-w-2xl mx-auto">
            Upload a video, preview it, and remove watermarks from the whole
            frame or just a selected area — in seconds.
          </p>
        </header>

        <VideoWatermarkRemover />

        <section className="mt-16 grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              t: "Private",
              d: "Processing happens locally in your browser. Nothing is uploaded.",
            },
            {
              t: "Flexible",
              d: "Remove watermarks from full frame or draw a box over a region.",
            },
            {
              t: "Instant",
              d: "No sign-up, no waiting in queues, no watermarks added back.",
            },
          ].map((f) => (
            <div key={f.t} className="glass rounded-2xl p-5">
              <h3 className="font-semibold text-white">{f.t}</h3>
              <p className="text-white/70 text-sm mt-1">{f.d}</p>
            </div>
          ))}
        </section>

        <footer className="mt-16 text-center text-sm text-white/70">
          <div className="flex flex-col items-center gap-2">
            {/* Fun Line */}
            <p className="tracking-wide font-sans text-sm">🚀 Built with passion & pixels</p>

            {/* Tech Stack Badges */}
            {/* <div className="flex gap-3 flex-wrap justify-center text-xs">
              <span className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 transition">
                ⚛️ Next.js
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 transition">
                🎨 Tailwind CSS
              </span>
              <span className="px-3 py-1 rounded-full bg-white/10 hover:bg-white/20 transition">
                🎬 FFmpeg.wasm
              </span>
            </div> */}

            {/* Bottom Text */}
            <p className="text-white/40 text-xs font-sans">
              Crafted for speed ⚡ & smooth experience
            </p>
          </div>
        </footer>
      </div>
    </main>
  );
}
