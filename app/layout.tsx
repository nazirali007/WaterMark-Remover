import type { Metadata, Viewport } from "next";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://cleanframe.app";

const description =
  "Remove watermarks from videos and images instantly, right in your browser. 100% private — your files never leave your device. Free, no sign-up, no quality loss.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "CleanFrame — Free Video & Image Watermark Remover (In-Browser, Private)",
    template: "%s · CleanFrame",
  }, 
  description,
  applicationName: "CleanFrame",
  keywords: [
    "video watermark remover",
    "image watermark remover",
    "free watermark remover",
    "online watermark remover",
    "remove watermark from video",
    "remove watermark from image",
    "remove logo from video",
    "ffmpeg watermark remover",
    "browser watermark remover",
    "private watermark remover",
    "watermark eraser",
    "delogo tool",
    "CleanFrame",
  ],
  authors: [{ name: "CleanFrame" }],
  creator: "CleanFrame",
  publisher: "CleanFrame",
  category: "technology",
  referrer: "origin-when-cross-origin",
  alternates: {
    canonical: "/",
    languages: { "en-US": "/" },
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "CleanFrame",
    title:
      "CleanFrame — Free Video & Image Watermark Remover (In-Browser, Private)",
    description,
    locale: "en_US",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "CleanFrame — Free Video & Image Watermark Remover",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "CleanFrame — Free Video & Image Watermark Remover",
    description,
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: { email: false, address: false, telephone: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#0b0613" },
    { media: "(prefers-color-scheme: dark)", color: "#0b0613" },
  ],
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const appJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "CleanFrame",
    url: siteUrl,
    applicationCategory: "MultimediaApplication",
    operatingSystem: "Any (browser-based)",
    description,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    featureList: [
      "Remove watermarks from videos (MP4, MOV, WebM, MKV)",
      "Remove watermarks from images (PNG, JPG, WebP)",
      "Multi-area watermark selection",
      "Whole-frame cleanup mode",
      "In-browser FFmpeg.wasm processing",
      "100% private — files never leave the device",
    ],
    browserRequirements:
      "Requires a modern browser with WebAssembly and SharedArrayBuffer support",
    author: { "@type": "Organization", name: "CleanFrame", url: siteUrl },
  };

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "CleanFrame",
    url: siteUrl,
    logo: `${siteUrl}/icon.svg`,
  };

  return (
    <html lang="en" dir="ltr">
      <head>
        <link rel="preconnect" href="https://unpkg.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://unpkg.com" />
      </head>
      <body className="bg-aurora min-h-screen">
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(appJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
      </body>
    </html>
  );
}
