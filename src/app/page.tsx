import React from "react";
import { redirect } from "next/navigation";
import { SlideshowStage } from "@/components/SlideshowStage";
import { getGuestByUuid, getSheetWishes } from "@/lib/sheets";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ id?: string; to?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const queryUuid = params.id || params.to;
  if (queryUuid) {
    redirect(`/${encodeURIComponent(queryUuid)}`);
  }

  const [fallbackGuest, wishes] = await Promise.all([
    getGuestByUuid(),
    getSheetWishes(),
  ]);

  return <SlideshowStage initialGuest={fallbackGuest} initialWishes={wishes} />;
}
