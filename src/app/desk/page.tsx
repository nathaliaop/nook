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

export default function DeskPage() {
  return (
    <Suspense fallback={<DeskWorkspace initialTab="read" />}>
      <DeskPageInner />
    </Suspense>
  );
}
