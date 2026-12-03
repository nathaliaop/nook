"use client";

import { Suspense } from "react";
import { StudyCalendarView } from "@/components/garden/StudyCalendarView";

export default function GardenCalendarPage() {
  return (
    <Suspense fallback={null}>
      <StudyCalendarView />
    </Suspense>
  );
}
