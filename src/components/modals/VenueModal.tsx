"use client";

import React, { useState } from "react";
import { Calendar, Check, Copy, ExternalLink, MapPin } from "lucide-react";
import { ModalSheet } from "./ModalSheet";
import type { InvitedSessions, Language } from "@/lib/types";
import { COPY, WEDDING_CONFIG } from "@/lib/weddingConfig";
import { buildGoogleCalendarUrl, downloadIcsFile } from "@/lib/calendar";

interface VenueModalProps {
  open: boolean;
  onClose: () => void;
  invitedSessions: InvitedSessions;
  lang: Language;
}

export function VenueModal({
  open,
  onClose,
  invitedSessions,
  lang,
}: VenueModalProps) {
  const t = COPY[lang];
  const { venue } = WEDDING_CONFIG;
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(venue.fullAddress);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = venue.fullAddress;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={t.venueTitle}
      closeLabel={t.close}
    >
      <div className="flex flex-col items-center text-center">
        <div className="rounded-2xl bg-champagne-light p-3 shadow-lg">
          <img
            src={venue.qrAsset}
            alt="Google Maps QR Code"
            className="h-40 w-40 object-contain"
          />
        </div>
        <p className="mt-2 text-xs text-champagne-muted">{t.venueQrCaption}</p>

        <div className="mt-4 w-full rounded-2xl border border-champagne/20 bg-forest-deep/65 p-4 text-left">
          <div className="flex items-start gap-2.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne" />
            <div>
              <p className="font-display text-xl text-champagne-light">
                {venue.fullName}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-champagne-muted">
                {venue.fullAddress}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 grid w-full grid-cols-1 gap-2.5 sm:grid-cols-2">
          <a
            href={venue.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-crimson px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-champagne-light hover:bg-crimson-deep"
          >
            <ExternalLink className="h-4 w-4" />
            <span>{t.venueOpenMaps}</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-champagne/30 bg-forest-deep/70 px-4 py-2.5 text-xs font-medium uppercase tracking-wider text-champagne hover:bg-forest-card"
          >
            {copied ? (
              <Check className="h-4 w-4 text-emerald-300" />
            ) : (
              <Copy className="h-4 w-4" />
            )}
            <span>{copied ? t.copied : t.venueCopyAddress}</span>
          </button>
        </div>

        {/* Save the Date Shortcuts */}
        <div className="mt-4 w-full border-t border-champagne/15 pt-4">
          <p className="mb-2.5 text-xs font-medium uppercase tracking-[0.16em] text-champagne-muted">
            {t.calendarTitle}
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <a
              href={buildGoogleCalendarUrl(invitedSessions, lang)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-champagne/25 bg-forest-deep/60 px-3 py-2 text-xs text-champagne hover:bg-forest-card"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>{t.calendarGoogle}</span>
            </a>
            <button
              type="button"
              onClick={() => downloadIcsFile(invitedSessions, lang)}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-champagne/25 bg-forest-deep/60 px-3 py-2 text-xs text-champagne hover:bg-forest-card"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>{t.calendarIcs}</span>
            </button>
          </div>
        </div>
      </div>
    </ModalSheet>
  );
}
