import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { NookProvider } from "@/context/NookProvider";
import { TopNav } from "@/components/TopNav";

export const metadata: Metadata = {
  title: "nook — Language Study Hub",
  description: "Personalized, anti-burnout Japanese and French study hub",
  manifest: "/manifest.json",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#0D0E11",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--nook-bg)] text-[var(--nook-ink)]">
        <NookProvider>
          <Suspense fallback={null}>
            <TopNav />
          </Suspense>
          <main className="mx-auto w-full max-w-3xl px-4 pt-6 pb-24 sm:py-7">{children}</main>
        </NookProvider>
      </body>
    </html>
  );
}
