import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "spec-first-nextjs",
  description: "Spec-first workflow for Figma → Next.js components",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
