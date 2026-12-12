"use client";

import React from "react";
import {
  Check,
  Gift,
  MapPin,
  MessageSquareHeart,
  QrCode,
  Send,
} from "lucide-react";
import type { ActiveModal, Language } from "@/lib/types";
import { COPY, WEDDING_CONFIG } from "@/lib/weddingConfig";

interface ActionDockProps {
  lang: Language;
  hasResponded: boolean;
  onOpenModal: (modal: ActiveModal) => void;
}

export function ActionDock({
  lang,
  hasResponded,
  onOpenModal,
}: ActionDockProps) {
  const t = COPY[lang];

  return (
    <nav
      aria-label="Invitation actions"
      className="relative z-20 flex w-full max-w-[600px] items-center justify-between gap-1 overflow-hidden rounded-full border border-champagne/25 bg-[#1d2820]/88 p-1 shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md sm:gap-1.5 sm:p-1.5"
    >
      {/* Primary CTA: RSVP */}
      <button
        type="button"
        onClick={() => onOpenModal("rsvp")}
        className="inline-flex min-h-[44px] flex-[1.3] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-crimson px-3 text-xs font-semibold uppercase tracking-[0.12em] text-champagne-light shadow-md transition-colors hover:bg-crimson-deep active:scale-[0.98] sm:min-h-[46px] sm:flex-none sm:px-4"
      >
        {hasResponded ? (
          <Check className="h-4 w-4 shrink-0" />
        ) : (
          <Send className="h-3.5 w-3.5 shrink-0" />
        )}
        <span className="whitespace-nowrap">{t.dockRsvp}</span>
      </button>

      {/* Check-in Pass */}
      <button
        type="button"
        onClick={() => onOpenModal("checkin")}
        aria-label={t.dockCheckIn}
        className="inline-flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-1.5 text-[11px] font-medium uppercase tracking-wider text-champagne/90 transition-colors hover:bg-champagne/10 hover:text-champagne-light sm:min-h-[46px] sm:flex-auto sm:px-3"
      >
        <QrCode className="h-4 w-4 shrink-0" />
        <span className="hidden whitespace-nowrap sm:inline">
          {t.dockCheckIn}
        </span>
      </button>

      {/* Venue / Map */}
      <button
        type="button"
        onClick={() => onOpenModal("venue")}
        aria-label={t.dockMap}
        className="inline-flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-1.5 text-[11px] font-medium uppercase tracking-wider text-champagne/90 transition-colors hover:bg-champagne/10 hover:text-champagne-light sm:min-h-[46px] sm:flex-auto sm:px-3"
      >
        <MapPin className="h-4 w-4 shrink-0" />
        <span className="hidden whitespace-nowrap sm:inline">{t.dockMap}</span>
      </button>

      {/* Gift */}
      <button
        type="button"
        onClick={() => onOpenModal("gift")}
        aria-label={t.dockGift}
        className="relative inline-flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-1.5 text-[11px] font-medium uppercase tracking-wider text-champagne/90 transition-colors hover:bg-champagne/10 hover:text-champagne-light sm:min-h-[46px] sm:flex-auto sm:px-3"
      >
        <Gift className="h-4 w-4 shrink-0" />
        <span className="hidden whitespace-nowrap sm:inline">{t.dockGift}</span>
        {WEDDING_CONFIG.isDraftFeatures && (
          <span
            title={t.draftBadge}
            className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-amber-300"
          />
        )}
      </button>

      {/* Wishes */}
      <button
        type="button"
        onClick={() => onOpenModal("wishes")}
        aria-label={t.dockWishes}
        className="relative inline-flex min-h-[44px] min-w-0 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-1.5 text-[11px] font-medium uppercase tracking-wider text-champagne/90 transition-colors hover:bg-champagne/10 hover:text-champagne-light sm:min-h-[46px] sm:flex-auto sm:px-3"
      >
        <MessageSquareHeart className="h-4 w-4 shrink-0" />
        <span className="hidden whitespace-nowrap sm:inline">
          {t.dockWishes}
        </span>
        {WEDDING_CONFIG.isDraftFeatures && (
          <span
            title={t.draftBadge}
            className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-amber-300"
          />
        )}
      </button>
    </nav>
  );
}
