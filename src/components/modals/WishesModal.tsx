"use client";

import React from "react";
import { Info } from "lucide-react";
import { ModalSheet } from "./ModalSheet";
import type { Language, WishNote } from "@/lib/types";
import { COPY, WEDDING_CONFIG } from "@/lib/weddingConfig";

interface WishesModalProps {
  open: boolean;
  onClose: () => void;
  wishes: WishNote[];
  lang: Language;
}

export function WishesModal({ open, onClose, wishes, lang }: WishesModalProps) {
  const t = COPY[lang];

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={t.wishesTitle}
      draftBadge={WEDDING_CONFIG.isDraftFeatures ? t.draftBadge : undefined}
      closeLabel={t.close}
    >
      {WEDDING_CONFIG.isDraftFeatures && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-300/35 bg-amber-500/10 p-3 text-xs text-amber-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>{t.draftWishesNotice}</span>
        </div>
      )}

      {wishes.length === 0 ? (
        <p className="py-6 text-center text-sm text-champagne-muted">
          {t.wishesEmpty}
        </p>
      ) : (
        <div className="space-y-3">
          {wishes.map((wish) => (
            <article
              key={wish.id}
              className="rounded-2xl border border-champagne/18 bg-forest-deep/65 p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-medium text-sm text-champagne-light">
                  {wish.name}
                </h3>
                <span className="rounded-full border border-champagne/25 px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-champagne-muted">
                  {wish.attendance === "Attending"
                    ? t.attendingTag
                    : t.declinedTag}
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-champagne/85">
                {wish.message}
              </p>
            </article>
          ))}
        </div>
      )}
    </ModalSheet>
  );
}
