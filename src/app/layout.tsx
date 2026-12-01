import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { NookProvider } from "@/context/NookProvider";
import { AskProvider } from "@/context/AskProvider";
import { TopNav } from "@/components/TopNav";
import { AskDrawer } from "@/components/AskDrawer";
import { PwaRegistrar } from "@/components/PwaRegistrar";

export const metadata: Metadata = {
  title: "nook · Language Study Hub",
  description: "Personalized, anti-burnout Japanese and French study hub",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "nook",
  },
};

export const viewport: Viewport = {
  themeColor: "#0D0E11",
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-[var(--nook-bg)] text-[var(--nook-ink)]">
        <NookProvider>
          <Suspense fallback={null}>
            <AskProvider>
              <PwaRegistrar />
              <TopNav />
              <main className="mx-auto w-full max-w-3xl px-4 pt-6 pb-24 sm:py-7">
                {children}
              </main>
              <AskDrawer />
            </AskProvider>
          </Suspense>
        </NookProvider>
      </body>
    </html>
  );
}
