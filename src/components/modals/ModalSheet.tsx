"use client";

import React, { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

interface ModalSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  draftBadge?: string;
  closeLabel?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function ModalSheet({
  open,
  onClose,
  title,
  draftBadge,
  closeLabel = "Close",
  footer,
  children,
}: ModalSheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={title}
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
          />

          {/* Sheet / Modal Panel */}
          <motion.div
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.98 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl border border-champagne/25 bg-[#243228] text-champagne shadow-[0_24px_64px_rgba(0,0,0,0.6)] sm:rounded-3xl"
          >
            {/* Fixed Header */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-champagne/15 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <h2 className="font-display text-2xl font-normal tracking-wide text-champagne-light">
                  {title}
                </h2>
                {draftBadge && (
                  <span className="rounded-full border border-amber-300/45 bg-amber-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-amber-200">
                    {draftBadge}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-champagne/20 bg-forest-deep/70 text-champagne transition-colors hover:bg-forest-card"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Internally Scrollable Body */}
            <div className="sheet-scroll flex-1 px-5 py-4">{children}</div>

            {/* Optional Pinned Footer */}
            {footer && (
              <div className="shrink-0 border-t border-champagne/15 bg-forest-deep/60 px-5 py-3.5">
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
