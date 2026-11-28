"use client";

import React from "react";
import {
  Check,
  Gift,
  MapPin,
  MessageSquareHeart,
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
      className="relative z-20 flex w-full max-w-[520px] items-center justify-between gap-1.5 rounded-full border border-champagne/25 bg-[#1d2820]/88 p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.45)] backdrop-blur-md"
    >
      {/* Primary CTA: RSVP */}
      <button
        type="button"
        onClick={() => onOpenModal("rsvp")}
        className="inline-flex min-h-[46px] flex-[1.35] items-center justify-center gap-1.5 rounded-full bg-crimson px-4 text-xs font-semibold uppercase tracking-[0.12em] text-champagne-light shadow-md transition-colors hover:bg-crimson-deep active:scale-[0.98]"
      >
        {hasResponded ? (
          <Check className="h-4 w-4 shrink-0" />
        ) : (
          <Send className="h-3.5 w-3.5 shrink-0" />
        )}
        <span>{t.dockRsvp}</span>
      </button>

      {/* Venue / Map */}
      <button
        type="button"
        onClick={() => onOpenModal("venue")}
        className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[11px] font-medium uppercase tracking-wider text-champagne/90 transition-colors hover:bg-champagne/10 hover:text-champagne-light"
      >
        <MapPin className="h-4 w-4 shrink-0" />
        <span className="hidden xs:inline sm:inline">{t.dockMap}</span>
      </button>

      {/* Gift (Draft) */}
      <button
        type="button"
        onClick={() => onOpenModal("gift")}
        className="relative inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[11px] font-medium uppercase tracking-wider text-champagne/90 transition-colors hover:bg-champagne/10 hover:text-champagne-light"
      >
        <Gift className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">{t.dockGift}</span>
        {WEDDING_CONFIG.isDraftFeatures && (
          <span
            title={t.draftBadge}
            className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-amber-300"
          />
        )}
      </button>

      {/* Wishes (Draft) */}
      <button
        type="button"
        onClick={() => onOpenModal("wishes")}
        className="relative inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[11px] font-medium uppercase tracking-wider text-champagne/90 transition-colors hover:bg-champagne/10 hover:text-champagne-light"
      >
        <MessageSquareHeart className="h-4 w-4 shrink-0" />
        <span className="hidden sm:inline">{t.dockWishes}</span>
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
