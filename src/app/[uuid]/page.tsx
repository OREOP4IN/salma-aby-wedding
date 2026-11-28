import React from "react";
import type { Metadata } from "next";
import { SlideshowStage } from "@/components/SlideshowStage";
import { getGuestByUuid, getSheetWishes } from "@/lib/sheets";

export const dynamic = "force-dynamic";

interface GuestPageProps {
  params: Promise<{ uuid: string }>;
}

export async function generateMetadata({
  params,
}: GuestPageProps): Promise<Metadata> {
  const { uuid } = await params;
  const guest = await getGuestByUuid(uuid);
  const title = guest.name
    ? `Undangan Pernikahan Salma & Aby — Untuk ${guest.name}`
    : "Undangan Pernikahan Salma & Aby — 01.01.2027";

  return {
    title,
    description:
      "Jumat, 1 Januari 2027 · Sanggar De Batavia, Jakarta Selatan",
    openGraph: {
      title,
      description:
        "Jumat, 1 Januari 2027 · Sanggar De Batavia, Jakarta Selatan",
      type: "website",
    },
  };
}

export default async function GuestInvitationPage({ params }: GuestPageProps) {
  const { uuid } = await params;
  const [guest, wishes] = await Promise.all([
    getGuestByUuid(uuid),
    getSheetWishes(),
  ]);

  return <SlideshowStage initialGuest={guest} initialWishes={wishes} />;
}
