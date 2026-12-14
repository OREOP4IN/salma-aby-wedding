import React from "react";
import { notFound, redirect } from "next/navigation";
import { isValidGuestUuidParam } from "@/lib/sheets";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ id?: string | string[]; to?: string | string[] }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const rawQuery = params.id ?? params.to;
  const queryUuid = Array.isArray(rawQuery) ? rawQuery[0] : rawQuery;
  const hasGuestLink = params.id !== undefined || params.to !== undefined;
  if (hasGuestLink) {
    if (typeof queryUuid !== "string" || !isValidGuestUuidParam(queryUuid)) {
      notFound();
    }
    redirect(`/${encodeURIComponent(queryUuid.trim())}`);
  }

  notFound();
}
