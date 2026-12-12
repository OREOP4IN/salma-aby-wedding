"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, Copy, Info } from "lucide-react";
import type { Language, WishNote } from "@/lib/types";
import { COPY, WEDDING_CONFIG } from "@/lib/weddingConfig";

interface WishesAndGiftsPageProps {
  wishes: WishNote[];
  lang: Language;
  autoScroll: boolean;
}

export function WishesAndGiftsPage({
  wishes,
  lang,
  autoScroll,
}: WishesAndGiftsPageProps) {
  const t = COPY[lang];
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const isPaused = useRef(false);
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);

  useEffect(() => {
    const scrollArea = scrollAreaRef.current;
    if (
      !autoScroll ||
      !scrollArea ||
      scrollArea.scrollHeight <= scrollArea.clientHeight + 1
    ) {
      return;
    }

    let frameId = 0;
    let previousTime = 0;
    const scroll = (time: number) => {
      if (previousTime && !isPaused.current) {
        const distance = ((time - previousTime) * 12) / 1000;
        const maxScroll = scrollArea.scrollHeight - scrollArea.clientHeight;
        scrollArea.scrollTop =
          scrollArea.scrollTop + distance >= maxScroll
            ? 0
            : scrollArea.scrollTop + distance;
      }
      previousTime = time;
      frameId = window.requestAnimationFrame(scroll);
    };

    frameId = window.requestAnimationFrame(scroll);
    return () => window.cancelAnimationFrame(frameId);
  }, [autoScroll, wishes]);

  async function copyNumber(accountNumber: string) {
    try {
      await navigator.clipboard.writeText(accountNumber);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = accountNumber;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    setCopiedAccount(accountNumber);
    window.setTimeout(() => setCopiedAccount(null), 2000);
  }

  return (
    <section
      aria-label="Wishes and gifts"
      data-no-story-tap="true"
      className="sheet-scroll flex h-full w-full items-start justify-center overflow-y-auto px-5 py-2 sm:px-12"
    >
      <div className="mx-auto flex w-full max-w-[980px] flex-col gap-5">
        <section>
          <h2 className="mb-2 text-center font-display text-2xl text-champagne-light sm:text-3xl">
            {t.wishesTitle}
          </h2>

          {WEDDING_CONFIG.isDraftFeatures && (
            <div className="mb-3 flex items-start gap-2.5 rounded-xl border border-amber-300/35 bg-amber-500/10 p-3 text-xs text-amber-100">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
              <span>{t.draftWishesNotice}</span>
            </div>
          )}

          <div
            ref={scrollAreaRef}
            className="sheet-scroll max-h-[30dvh] space-y-3 overflow-y-auto overscroll-contain rounded-2xl"
            aria-label={t.wishesTitle}
            tabIndex={0}
            onPointerEnter={() => {
              isPaused.current = true;
            }}
            onPointerLeave={() => {
              isPaused.current = false;
            }}
            onTouchStart={() => {
              isPaused.current = true;
            }}
            onTouchEnd={() => {
              isPaused.current = false;
            }}
          >
            {wishes.length === 0 ? (
              <p className="py-5 text-center text-sm text-champagne-muted">
                {t.wishesEmpty}
              </p>
            ) : (
              wishes.map((wish) => (
                <article
                  key={wish.id}
                  className="rounded-2xl border border-champagne/18 bg-forest-deep/65 p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-medium text-champagne-light">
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
              ))
            )}
          </div>
        </section>

        <section>
          <h2 className="mb-2 text-center font-display text-2xl text-champagne-light sm:text-3xl">
            {t.giftTitle}
          </h2>
          <p className="mb-3 text-center text-xs leading-relaxed text-champagne-muted">
            {t.giftLead}
          </p>

          <div className="grid grid-cols-1 gap-3 pb-3 sm:grid-cols-2">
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
        </section>
      </div>
    </section>
  );
}
