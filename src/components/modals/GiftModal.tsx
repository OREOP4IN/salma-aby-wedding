"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";
import { ModalSheet } from "./ModalSheet";
import type { Language } from "@/lib/types";
import { COPY, WEDDING_CONFIG } from "@/lib/weddingConfig";

interface GiftModalProps {
  open: boolean;
  onClose: () => void;
  lang: Language;
}

export function GiftModal({ open, onClose, lang }: GiftModalProps) {
  const t = COPY[lang];
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);

  async function copyNumber(accountNumber: string) {
    try {
      await navigator.clipboard.writeText(accountNumber);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = accountNumber;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopiedAccount(accountNumber);
    window.setTimeout(() => setCopiedAccount(null), 2000);
  }

  return (
    <ModalSheet
      open={open}
      onClose={onClose}
      title={t.giftTitle}
      // draftBadge={WEDDING_CONFIG.isDraftFeatures ? t.draftBadge : undefined}
      closeLabel={t.close}
    >
      {/* {WEDDING_CONFIG.isDraftFeatures && (
        <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-300/35 bg-amber-500/10 p-3 text-xs text-amber-100">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <span>{t.draftGiftNotice}</span>
        </div>
      )} */}

      <p className="mb-4 text-xs leading-relaxed text-champagne-muted">
        {t.giftLead}
      </p>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {WEDDING_CONFIG.gifts.map((gift) => {
          const isCopied = copiedAccount === gift.accountNumber;
          return (
            <div
              key={gift.accountNumber}
              className="rounded-2xl border border-champagne/20 bg-forest-deep/70 p-4"
            >
              <p className="text-xs font-medium uppercase tracking-wider text-champagne-muted">
                {gift.bank}
              </p>
              <p className="mt-1 tabular-nums font-display text-xl tracking-wider text-champagne-light sm:text-2xl">
                {gift.accountNumber}
              </p>
              <p className="mt-0.5 text-xs text-champagne/80">
                a.n. {gift.accountName}
              </p>
              <button
                type="button"
                onClick={() => copyNumber(gift.accountNumber)}
                className="mt-3 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-champagne/25 bg-forest-card px-4 py-2 text-xs font-medium uppercase tracking-wider text-champagne transition-colors hover:bg-forest-base"
              >
                {isCopied ? (
                  <Check className="h-4 w-4 text-emerald-300" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{isCopied ? t.copied : t.copyAccount}</span>
              </button>
            </div>
          );
        })}
      </div>
    </ModalSheet>
  );
}
