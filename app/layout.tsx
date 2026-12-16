import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TORIIS GATE — Graph Vizier · tor∨sg∧te",
  description:
    "CP.G-VIZ — animated visualizer for the typed_execution_dag of the TORIIS GATE 2.0.0 substrate: 15 nodes, 14-step cadence simulation, pillar glyphs, narration contract.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
