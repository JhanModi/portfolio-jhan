import type { Metadata, Viewport } from "next";
import { Pixelify_Sans, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";

const pixel = Pixelify_Sans({ subsets: ["latin"], variable: "--font-pixel", display: "swap" });
const sans = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-sans", display: "swap" });
const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "jhan modi · applied ai engineer",
  description:
    "jhan modi builds llm systems (rag, agents, evals) and measures whether they actually work. m.s. cs at northeastern, boston.",
  openGraph: {
    title: "jhan modi · applied ai engineer",
    description: "llm systems with baselines, locked holdouts and honest caveats.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#f5f1e4",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${pixel.variable} ${sans.variable} ${mono.variable}`}>
      <body>{children}</body>
    </html>
  );
}
