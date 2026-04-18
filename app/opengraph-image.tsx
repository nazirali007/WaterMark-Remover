import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "CleanFrame — Free Video & Image Watermark Remover";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(1200px 600px at 20% 20%, #7c1d6f 0%, transparent 60%), radial-gradient(900px 500px at 80% 80%, #b45309 0%, transparent 60%), #0b0613",
          color: "white",
          padding: 80,
        }}
      >
        <div
          style={{
            fontSize: 28,
            letterSpacing: 8,
            textTransform: "uppercase",
            opacity: 0.75,
            marginBottom: 20,
          }}
        >
          Video & Image Watermark Remover
        </div>
        <div
          style={{
            fontSize: 150,
            fontWeight: 800,
            backgroundImage: "linear-gradient(90deg, #f0abfc, #fda4af, #fcd34d)",
            backgroundClip: "text",
            color: "transparent",
            lineHeight: 1.05,
          }}
        >
          CleanFrame
        </div>
        <div
          style={{
            fontSize: 38,
            opacity: 0.9,
            marginTop: 28,
            textAlign: "center",
            maxWidth: 900,
          }}
        >
          Remove watermarks in your browser — private, free, instant.
        </div>
        <div
          style={{
            marginTop: 36,
            display: "flex",
            gap: 16,
            fontSize: 22,
            opacity: 0.85,
          }}
        >
          <span
            style={{
              padding: "8px 18px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.12)",
            }}
          >
            🔒 100% Private
          </span>
          <span
            style={{
              padding: "8px 18px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.12)",
            }}
          >
            ⚡ Instant
          </span>
          <span
            style={{
              padding: "8px 18px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.12)",
            }}
          >
            🆓 Free Forever
          </span>
        </div>
      </div>
    ),
    { ...size }
  );
}
