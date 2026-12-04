"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { DeskWorkspace, type DeskTab } from "@/components/desk/DeskWorkspace";

function DeskPageInner() {
  const searchParams = useSearchParams();
  const rawTab = searchParams.get("tab");
  const initialTab: DeskTab =
    rawTab === "watch" || rawTab === "essays" || rawTab === "chat" || rawTab === "read"
      ? rawTab
      : "read";

  return <DeskWorkspace initialTab={initialTab} />;
}

function DeskFallback() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="h-12 rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
      <div className="min-h-[260px] rounded-2xl border border-[var(--nook-border)] bg-[var(--nook-surface)]" />
    </div>
  );
}

export default function DeskPage() {
  return (
    <Suspense fallback={<DeskFallback />}>
      <DeskPageInner />
    </Suspense>
  );
}
