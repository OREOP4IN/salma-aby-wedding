"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { Language } from "@/lib/types";
import { COPY } from "@/lib/weddingConfig";

interface WeddingCountdownProps {
  targetDate: string;
  lang: Language;
}

interface CountdownValues {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function getCountdownValues(targetTime: number): CountdownValues {
  const remainingSeconds = Math.max(
    0,
    Math.floor((targetTime - Date.now()) / 1000),
  );

  return {
    days: Math.floor(remainingSeconds / 86_400),
    hours: Math.floor((remainingSeconds % 86_400) / 3_600),
    minutes: Math.floor((remainingSeconds % 3_600) / 60),
    seconds: remainingSeconds % 60,
  };
}

export function WeddingCountdown({ targetDate, lang }: WeddingCountdownProps) {
  const [values, setValues] = useState<CountdownValues | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const copy = COPY[lang];

  useEffect(() => {
    const targetTime = new Date(targetDate).getTime();
    const updateCountdown = () => setValues(getCountdownValues(targetTime));

    updateCountdown();
    const timerId = window.setInterval(updateCountdown, 1000);
    return () => window.clearInterval(timerId);
  }, [targetDate]);

  const units = [
    { key: "days", label: copy.countdownDays, value: values?.days },
    { key: "hours", label: copy.countdownHours, value: values?.hours },
    { key: "minutes", label: copy.countdownMinutes, value: values?.minutes },
    { key: "seconds", label: copy.countdownSeconds, value: values?.seconds },
  ];

  return (
    <div
      role="timer"
      aria-label={copy.countdownTitle}
      aria-live="off"
      className="relative z-10 mb-4 flex shrink-0 items-start gap-1.5 sm:mb-5 sm:gap-2"
    >
      {units.map(({ key, label, value }) => {
        const displayValue =
          value === undefined ? "--" : String(value).padStart(2, "0");

        return (
          <div
            key={key}
            className="flex w-[3.15rem] flex-col items-center gap-1 sm:w-[3.6rem]"
          >
            <div className="relative grid h-11 w-full place-items-center overflow-hidden rounded-md border border-champagne/30 bg-forest-deep/65 shadow-[0_5px_16px_rgba(0,0,0,0.22)] backdrop-blur-sm sm:h-9">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-1/2 z-10 border-t border-champagne/20"
              />
              {prefersReducedMotion ? (
                <span className="font-sans tabular-nums text-lg leading-none text-champagne-light sm:text-xl">
                  {displayValue}
                </span>
              ) : (
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span
                    key={displayValue}
                    initial={{ rotateX: -85, opacity: 0.35 }}
                    animate={{ rotateX: 0, opacity: 1 }}
                    exit={{ rotateX: 85, opacity: 0.35 }}
                    transition={{ duration: 0.24, ease: "easeOut" }}
                    style={{
                      transformPerspective: 260,
                      transformOrigin: "50% 50%",
                      backfaceVisibility: "hidden",
                    }}
                    className="font-sans tabular-nums text-lg leading-none text-champagne-light sm:text-xl"
                  >
                    {displayValue}
                  </motion.span>
                </AnimatePresence>
              )}
            </div>
            <span className="font-sans text-[8px] uppercase leading-none tracking-[0.08em] text-champagne/85 sm:text-[9px]">
              {label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
