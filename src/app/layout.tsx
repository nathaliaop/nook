import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { NookProvider } from "@/context/NookProvider";
import { AskProvider } from "@/context/AskProvider";
import { TopNav } from "@/components/TopNav";
import { AskDrawer } from "@/components/AskDrawer";
import { GardenModals } from "@/components/garden/GardenModals";
import { PwaRegistrar } from "@/components/PwaRegistrar";
import { ActiveStudyTimeTracker } from "@/components/ActiveStudyTimeTracker";

export const metadata: Metadata = {
  title: "nook - Language Study Hub",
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
    statusBarStyle: "default",
    title: "nook",
  },
};

export const viewport: Viewport = {
  themeColor: "#0D0E11",
  viewportFit: "cover",
};

const PRE_PAINT_SCRIPT = `(function(){try{document.documentElement.setAttribute("data-nook-hydrating","1");setTimeout(function(){document.documentElement.removeAttribute("data-nook-hydrating")},1500);var r=localStorage.getItem("nook_v1_state");if(!r)return;var s=JSON.parse(r).settings||{};if(s.theme==="light"){document.documentElement.classList.add("nook-light");var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","#F9F9F8")}if(s.uiLocale==="pt"){document.documentElement.lang="pt-BR";document.title="nook - Central de Estudos de Idiomas"}}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: PRE_PAINT_SCRIPT }} />
      </head>
      <body className="min-h-screen bg-[var(--nook-bg)] text-[var(--nook-ink)]">
        <NookProvider>
          <Suspense fallback={null}>
            <AskProvider>
              <PwaRegistrar />
              <ActiveStudyTimeTracker />
              <TopNav />
              <main className="mx-auto w-full max-w-3xl px-4 pt-6 pb-24 md:py-7">
                {children}
                <footer className="mt-10 text-center text-[11px] text-[var(--nook-ink-subtle)]/70">
                  Captions via{" "}
                  <a
                    href="https://supadata.ai/r/5FNKBKW4"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline decoration-[var(--nook-border)] underline-offset-2 transition-colors hover:text-[var(--nook-ink-muted)]"
                  >
                    Supadata
                  </a>
                </footer>
              </main>
              <AskDrawer />
              <GardenModals />
            </AskProvider>
          </Suspense>
        </NookProvider>
      </body>
    </html>
  );
}
