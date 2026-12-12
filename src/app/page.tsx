import React from "react";
import { redirect } from "next/navigation";
import { SlideshowStage } from "@/components/SlideshowStage";
import {
  getGuestByUuid,
  getSheetWishes,
  isValidGuestUuidParam,
} from "@/lib/sheets";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ id?: string | string[]; to?: string | string[] }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const rawQuery = params.id ?? params.to;
  const queryUuid = Array.isArray(rawQuery) ? rawQuery[0] : rawQuery;
  if (typeof queryUuid === "string" && isValidGuestUuidParam(queryUuid)) {
    redirect(`/${encodeURIComponent(queryUuid.trim())}`);
  }

  const [fallbackGuest, wishes] = await Promise.all([
    getGuestByUuid(),
    getSheetWishes(),
  ]);

  return <SlideshowStage initialGuest={fallbackGuest} initialWishes={wishes} />;
}
