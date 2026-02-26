import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RepairTrack — Job Tracking & Profit Analysis for Repair Shops",
  description: "Stop answering 'Is it ready yet?' calls. Give customers a live tracking link. See which repairs actually make you money. $19/mo, not $199.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
