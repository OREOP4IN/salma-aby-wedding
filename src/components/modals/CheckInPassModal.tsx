"use client";

import React from "react";
import { QRCodeSVG } from "qrcode.react";
import type { GuestRecord, Language } from "@/lib/types";
import { COPY } from "@/lib/weddingConfig";
import { ModalSheet } from "./ModalSheet";

interface CheckInPassModalProps {
  open: boolean;
  onClose: () => void;
  guest: GuestRecord;
  lang: Language;
}

export function CheckInPassModal({
  open,
  onClose,
  guest,
  lang,
}: CheckInPassModalProps) {
  const t = COPY[lang];

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={t.checkInTitle}
      closeLabel={t.close}
    >
      {guest.isKnownGuest && guest.uuid ? (
        <div className="flex flex-col items-center text-center">
          <div className="rounded-2xl bg-champagne-light p-3 shadow-lg">
            <QRCodeSVG
              value={guest.uuid}
              size={232}
              level="M"
              includeMargin
              title={t.checkInTitle}
            />
          </div>
          <p className="mt-4 font-display text-2xl text-champagne-light">
            {guest.name || t.coverFallbackGuest}
          </p>
          <p className="mt-2 max-w-xs text-sm leading-relaxed text-champagne-muted">
            {t.checkInInstruction}
          </p>
        </div>
      ) : (
        <p role="alert" className="text-center text-sm text-champagne-muted">
          {t.checkInUnavailable}
        </p>
      )}
    </ModalSheet>
  );
}
