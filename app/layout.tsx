import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CleanFrame — Video & Image Watermark Remover",
  description:
    "CleanFrame removes watermarks from your videos and images instantly — right in your browser. Private, fast, and free.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-aurora min-h-screen">{children}</body>
    </html>
  );
}
