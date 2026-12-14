import React from "react";
import { notFound } from "next/navigation";
import { SlideshowStage } from "@/components/SlideshowStage";
import { getGuestByUuid, getSheetWishes } from "@/lib/sheets";

export const dynamic = "force-dynamic";

export default async function DevOnlyPage() {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const [fallbackGuest, wishes] = await Promise.all([
    getGuestByUuid(),
    getSheetWishes(),
  ]);

  return <SlideshowStage initialGuest={fallbackGuest} initialWishes={wishes} />;
}
