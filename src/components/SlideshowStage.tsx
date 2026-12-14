"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, MailOpen } from "lucide-react";
import { BotanicalBorder } from "./BotanicalBorder";
import { AtmosphericOverlay } from "./AtmosphericOverlay";
import { PhotoFrame } from "./PhotoFrame";
import { ActionDock } from "./ActionDock";
import { RsvpModal } from "./modals/RsvpModal";
import { VenueModal } from "./modals/VenueModal";
import { GiftModal } from "./modals/GiftModal";
import { WishesModal } from "./modals/WishesModal";
import { CheckInPassModal } from "./modals/CheckInPassModal";
import { WeddingCountdown } from "./WeddingCountdown";
import { WishesAndGiftsPage } from "./WishesAndGiftsPage";
import { WeddingMusicPlayer } from "./WeddingMusicPlayer";
import type {
  ActiveModal,
  GuestRecord,
  Language,
  WishNote,
} from "@/lib/types";
import { COPY, WEDDING_CONFIG } from "@/lib/weddingConfig";

interface SlideshowStageProps {
  initialGuest: GuestRecord;
  initialWishes?: WishNote[];
}

const TOTAL_SLIDES = 5;
const GALLERY_EASE = [0.22, 1, 0.36, 1] as const;

interface GalleryCardCustom {
  dir: 1 | -1;
  spread: number;
  position: -1 | 0 | 1;
}

const galleryCardVariants = {
  enter: ({ dir, spread }: GalleryCardCustom) => ({
    x: `${dir > 0 ? spread * 1.55 : -spread * 1.55}%`,
    scale: 0.72,
    rotateY: dir > 0 ? -24 : 24,
    opacity: 0,
  }),
  center: ({ position, spread }: GalleryCardCustom) => ({
    x: `${position * spread}%`,
    scale: position === 0 ? 1.05 : 0.85,
    rotateY: position === 0 ? 0 : position > 0 ? -14 : 14,
    opacity: position === 0 ? 1 : 0.72,
  }),
  exit: ({ dir, spread }: GalleryCardCustom) => ({
    x: `${dir > 0 ? -spread * 1.55 : spread * 1.55}%`,
    scale: 0.72,
    rotateY: dir > 0 ? 24 : -24,
    opacity: 0,
  }),
};

const GALLERY_PHOTOS = [
  {
    src: "/images/photos/gallery-01.webp",
    placeholderSrc: "/images/photos/placeholders/gallery-01.svg",
    alt: "Salma and Aby, gallery photograph one",
    caption: {
      id: "2016. Where the plot began: SMAN 8 Jakarta, brought together by Perwakilan Kelas regen & Kemasyarakatan.",
      en: "2016. Where the plot began: SMAN 8 Jakarta, brought together by Perwakilan Kelas regen & Kemasyarakatan.",
    },
  },
  {
    src: "/images/photos/gallery-02.webp",
    placeholderSrc: "/images/photos/placeholders/gallery-02.svg",
    alt: "Salma and Aby, gallery photograph two",
    caption: {
      id: "A 'mentor and mentee' dinner session—spoiler alert: feelings were definitely blooming.",
      en: "A 'mentor and mentee' dinner session—spoiler alert: feelings were definitely blooming.",
    },
  },
  {
    src: "/images/photos/gallery-03.webp",
    placeholderSrc: "/images/photos/placeholders/gallery-03.svg",
    alt: "Salma and Aby, gallery photograph three",
    caption: {
      id: "2017. A chapter filled with affection, unfinished conversations, and an unexpected goodbye. Not every ending comes with proper closure, our first relationship era came to an end.",
      en: "2017. A chapter filled with affection, unfinished conversations, and an unexpected goodbye. Not every ending comes with proper closure, our first relationship era came to an end.",
    },
  },
  {
    src: "/images/photos/gallery-04.webp",
    placeholderSrc: "/images/photos/placeholders/gallery-01.svg",
    alt: "Salma and Aby, gallery photograph four",
    caption: {
      id: "2023. What seemed like an ordinary reunion turned into a second chance at the love story we once left behind.",
      en: "2023. What seemed like an ordinary reunion turned into a second chance at the love story we once left behind.",
    },
  },
  {
    src: "/images/photos/gallery-05.webp",
    placeholderSrc: "/images/photos/placeholders/gallery-02.svg",
    alt: "Salma and Aby, gallery photograph five",
    caption: {
      id: "2024. Who said we outgrew our high school uniforms?",
      en: "2024. Who said we outgrew our high school uniforms?",
    },
  },
  {
    src: "/images/photos/gallery-06.webp",
    placeholderSrc: "/images/photos/placeholders/gallery-03.svg",
    alt: "Salma and Aby, gallery photograph six",
    caption: {
      id: "2025. Aby's graduation—officially supported by his #1 cheerleader, Salma.",
      en: "2025. Aby's graduation—officially supported by his #1 cheerleader, Salma.",
    },
  },
  {
    src: "/images/photos/gallery-07.webp",
    placeholderSrc: "/images/photos/placeholders/gallery-01.svg",
    alt: "Salma and Aby, gallery photograph seven",
    caption: {
      id: "2026. Our 3rd Anniversary!",
      en: "2026. Our 3rd Anniversary!",
    },
  },
  {
    src: "/images/photos/gallery-08.webp",
    placeholderSrc: "/images/photos/placeholders/gallery-02.svg",
    alt: "Salma and Aby, gallery photograph eight",
    caption: {
      id: "Serving Javanese heritage.",
      en: "Serving Javanese heritage.",
    },
  },
  {
    src: "/images/photos/gallery-09.webp",
    placeholderSrc: "/images/photos/placeholders/gallery-03.svg",
    alt: "Salma and Aby, gallery photograph nine",
    caption: {
      id: "August 5th, Salma with her proposal bouquet (spoiler: she said yes!).",
      en: "August 5th, Salma with her proposal bouquet (spoiler: she said yes!).",
    },
  },
  {
    src: "/images/photos/gallery-10.webp",
    placeholderSrc: "/images/photos/placeholders/gallery-01.svg",
    alt: "Salma and Aby, gallery photograph ten",
    caption: {
      id: "Something blue, something true: Aby popping the big question with a blue feather.",
      en: "Something blue, something true: Aby popping the big question with a blue feather.",
    },
  },
  {
    src: "/images/photos/gallery-11.webp",
    placeholderSrc: "/images/photos/placeholders/gallery-02.svg",
    alt: "Salma and Aby, gallery photograph eleven",
    caption: {
      id: "Officially engaged on 10/10—a 10/10 match counting down to becoming one.",
      en: "Officially engaged on 10/10—a 10/10 match counting down to becoming one.",
    },
  },
  {
    src: "/images/photos/gallery-12.webp",
    placeholderSrc: "/images/photos/placeholders/gallery-03.svg",
    alt: "Salma and Aby, gallery photograph twelve",
    caption: {
      id: "On to the next chapter of our story—together, forever.",
      en: "On to the next chapter of our story—together, forever.",
    },
  },
] as const;

export function SlideshowStage({
  initialGuest,
  initialWishes,
}: SlideshowStageProps) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [lang, setLang] = useState<Language>("en");
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [guest, setGuest] = useState<GuestRecord>(initialGuest);
  const [galleryState, setGalleryState] = useState<{
    index: number;
    direction: 1 | -1;
  }>({ index: 0, direction: 1 });
  const [gallerySpread, setGallerySpread] = useState(70);
  const [wishes, setWishes] = useState<WishNote[]>(
    initialWishes && initialWishes.length > 0
      ? initialWishes
      : WEDDING_CONFIG.draftWishes
  );

  const galleryIndex = galleryState.index;
  const galleryDirection = galleryState.direction;

  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const suppressTapUntil = useRef(0);
  const prefersReducedMotion = useReducedMotion();

  const t = COPY[lang];
  const { couple, event, venue } = WEDDING_CONFIG;

  const selectGalleryPhoto = useCallback(
    (nextIndex: number, dir?: 1 | -1) => {
      setGalleryState((prev) => {
        if (prev.index === nextIndex) return prev;
        if (dir) return { index: nextIndex, direction: dir };
        const forwardSteps =
          (nextIndex - prev.index + GALLERY_PHOTOS.length) %
          GALLERY_PHOTOS.length;
        const direction: 1 | -1 =
          forwardSteps <= GALLERY_PHOTOS.length / 2 ? 1 : -1;
        return { index: nextIndex, direction };
      });
    },
    []
  );

  // Responsive horizontal spread (% of card width) for GPU-only carousel transforms
  useEffect(() => {
    const smMq = window.matchMedia("(min-width: 640px)");
    const mdMq = window.matchMedia("(min-width: 768px)");
    const updateSpread = () => {
      if (mdMq.matches) setGallerySpread(108);
      else if (smMq.matches) setGallerySpread(94);
      else setGallerySpread(68);
    };
    updateSpread();
    smMq.addEventListener("change", updateSpread);
    mdMq.addEventListener("change", updateSpread);
    return () => {
      smMq.removeEventListener("change", updateSpread);
      mdMq.removeEventListener("change", updateSpread);
    };
  }, []);

  // Auto-advance gallery every 8s (resets cleanly whenever user switches photos)
  useEffect(() => {
    if (slideIndex !== 2 || prefersReducedMotion) return;
    const timerId = window.setInterval(() => {
      setGalleryState((current) => ({
        index: (current.index + 1) % GALLERY_PHOTOS.length,
        direction: 1,
      }));
    }, 8000);
    return () => window.clearInterval(timerId);
  }, [slideIndex, galleryIndex, prefersReducedMotion]);

  // Preload adjacent gallery images ahead of transitions so frames never hitch
  useEffect(() => {
    if (slideIndex < 1 || slideIndex > 2) return;
    const offsets = slideIndex === 1 ? [0, 1, -1] : [-2, -1, 1, 2];
    const total = GALLERY_PHOTOS.length;
    for (const offset of offsets) {
      const idx = (galleryIndex + offset + total) % total;
      const img = new window.Image();
      img.decoding = "async";
      img.src = GALLERY_PHOTOS[idx].src;
    }
  }, [slideIndex, galleryIndex]);

  const goToSlide = useCallback((nextIndex: number) => {
    setSlideIndex(Math.max(0, Math.min(TOTAL_SLIDES - 1, nextIndex)));
  }, []);

  const nextSlide = useCallback(() => {
    setSlideIndex((prev) => Math.min(TOTAL_SLIDES - 1, prev + 1));
  }, []);

  const prevSlide = useCallback(() => {
    setSlideIndex((prev) => Math.max(0, prev - 1));
  }, []);

  // Keyboard navigation (disabled while a modal is open or on cover slide 0)
  useEffect(() => {
    if (activeModal || slideIndex === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        nextSlide();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        prevSlide();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeModal, slideIndex, nextSlide, prevSlide]);

  // Touch swipe navigation on mobile & iPad
  function handleTouchStart(e: React.TouchEvent) {
    if (activeModal) return;
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (
      activeModal ||
      touchStartX.current === null ||
      touchStartY.current === null
    ) {
      return;
    }
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;

    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      suppressTapUntil.current = Date.now() + 400;
      if (dx < 0) nextSlide();
      else prevSlide();
    }
  }

  function handleStoryTap(e: React.MouseEvent<HTMLElement>) {
    if (
      activeModal ||
      slideIndex === 0 ||
      !window.matchMedia("(max-width: 767px)").matches ||
      Date.now() < suppressTapUntil.current
    ) {
      return;
    }

    const target = e.target;
    if (
      !(target instanceof Element) ||
      target.closest(
        "button, a, input, select, textarea, [role='button'], [data-no-story-tap='true']"
      )
    ) {
      return;
    }

    if (e.clientX < e.currentTarget.clientWidth / 2) prevSlide();
    else nextSlide();
  }

  const displayName = guest.name || t.coverFallbackGuest;
  const dateDisplay = lang === "id" ? event.dateDisplayId : event.dateDisplayEn;
  const brideParents =
    lang === "id" ? couple.brideParentsId : couple.brideParentsEn;
  const groomParents =
    lang === "id" ? couple.groomParentsId : couple.groomParentsEn;
  const isBoth = guest.invitedSessions === "both";
  const singleSession =
    guest.invitedSessions === "akad"
      ? event.sessions.akad
      : event.sessions.resepsi;

  return (
    <main
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      onClick={handleStoryTap}
      className="canva-paper fixed inset-0 flex h-[100dvh] w-screen flex-col justify-between overflow-hidden select-none"
      style={{
        paddingTop: "max(12px, env(safe-area-inset-top))",
        paddingBottom: "max(12px, env(safe-area-inset-bottom))",
        paddingLeft: "max(12px, env(safe-area-inset-left))",
        paddingRight: "max(12px, env(safe-area-inset-right))",
      }}
    >
      {/* ====================================================================
          LOCKED FULL-BLEED VISUAL BACKDROP LAYER (Pure opacity crossfade —
          NEVER uses transforms on fixed children so assets NEVER jump/shift
          across slide changes or display dimensions!)
         ==================================================================== */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[2] overflow-hidden"
      >
        {/* Cover, gallery, and event use the full-bleed blush garden rose frame */}
        <motion.div
          initial={false}
          animate={{ opacity: slideIndex === 1 ? 0 : 1 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <BotanicalBorder />
        </motion.div>

        {/* Slide 1 (Couple): Enlarged Engraved Rose + Locked Diagonal Script + Enlarged Vine */}
        <motion.div
          initial={false}
          animate={{ opacity: slideIndex === 1 ? 1 : 0 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          {/* Enlarged Rose Engraving Container — Gracefully curved script anchored inside */}
          <div className="absolute top-[74px] -left-[4%] w-[clamp(220px,60vw,310px)] aspect-square md:top-[4%] md:left-[2%] md:w-[clamp(340px,38vw,540px)]">
            <img
              src="/images/ornaments/rose-engraving.webp"
              alt=""
              decoding="async"
              className="h-full w-full object-contain opacity-50 mix-blend-screen"
            />
            <svg
              viewBox="0 0 400 260"
              className="pointer-events-none absolute top-[10%] left-[4%] w-[98%] h-auto overflow-visible drop-shadow-[0_2px_10px_rgba(0,0,0,0.48)]"
              aria-hidden="true"
            >
              <defs>
                <path
                  id="rose-script-curve"
                  d="M 18,212 Q 175,156 368,42"
                  fill="none"
                />
              </defs>
              <text
                fill="#FAF1DD"
                className="font-sloop"
                fontSize="50"
                letterSpacing="0"
              >
                <textPath
                  href="#rose-script-curve"
                  startOffset="50%"
                  textAnchor="middle"
                >
                  {t.coverScriptTitle}
                </textPath>
              </text>
            </svg>
          </div>

          {/* Enlarged Bottom-Right Engraved Vine Scrollwork */}
          <img
            src="/images/ornaments/vine-ornament.webp"
            alt=""
            decoding="async"
            className="absolute -right-[2%] -bottom-[3%] w-[clamp(220px,38vw,520px)] h-auto opacity-75"
          />
        </motion.div>

        {/* Slide 4 (Event): Giant Crimson Lily + Dead-Center Pollen */}
        <motion.div
          initial={false}
          animate={{ opacity: slideIndex === 3 ? 1 : 0 }}
          transition={{ duration: 0.45, ease: "easeInOut" }}
          className="event-details-lily-wrap absolute inset-0 flex justify-center"
        >
          <div className="event-details-lily relative flex aspect-square w-[min(56vw,210px)] items-center justify-center sm:h-[min(34dvh,320px)] sm:w-[min(34vw,320px)] sm:-translate-y-4">
            <img
              src="/images/ornaments/lily-red.webp"
              alt=""
              decoding="async"
              className={`h-full w-full object-contain opacity-[0.36] drop-shadow-[0_18px_38px_rgba(0,0,0,0.24)] ${
                !prefersReducedMotion ? "lily-spin" : ""
              } ${slideIndex !== 3 ? "lily-spin-paused" : ""}`}
            />
            {/* Center Pollen — locked to exact 50%/50% heart of the lily on ALL screen sizes */}
            {isBoth && (
              <img
                src="/images/ornaments/lily-line-small.webp"
                alt=""
                decoding="async"
                className="absolute top-1/2 left-1/2 w-[clamp(34px,6.2vw,62px)] -translate-x-1/2 -translate-y-1/2 opacity-92 drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]"
              />
            )}
          </div>
        </motion.div>
      </div>

      {/* Grainy film texture + drifting champagne bokeh particles + soft vignette */}
      <AtmosphericOverlay />

      {/* Top Progress Bars (only after opening invitation) + Subtle Language Pill */}
      <header className="relative z-30 mx-auto flex w-full max-w-[1360px] flex-col gap-2.5 px-2 sm:px-5">
        {slideIndex > 0 && (
          <div
            role="tablist"
            aria-label="Slideshow progress"
            className="grid w-full grid-cols-5 gap-2"
          >
            {[0, 1, 2, 3, 4].map((idx) => {
              const isCurrent = idx === slideIndex;
              const isPassed = idx < slideIndex;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => goToSlide(idx)}
                  className="group py-1.5"
                >
                  <span
                    className={`block h-[3px] w-full rounded-full transition-all duration-300 ${
                      isCurrent
                        ? "bg-champagne-light shadow-[0_0_8px_rgba(239,225,193,0.6)]"
                        : isPassed
                        ? "bg-champagne/65"
                        : "bg-champagne/25 group-hover:bg-champagne/45"
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}

        <div className="relative flex items-center justify-between gap-3">
          <div className="min-w-0">
            {slideIndex === 0 ? (
              <span className="font-sans tabular-nums absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[clamp(0.85rem,1.4vw,1.05rem)] tracking-[0.22em] text-champagne/90 max-[380px]:left-0 max-[380px]:translate-x-0">
                {event.dateDot}
              </span>
            ) : (
              <p className="truncate font-sans text-xs tracking-wide text-champagne/90 sm:text-sm">
                <span className="mr-1.5 text-[10px] uppercase tracking-[0.18em] text-champagne-muted">
                  {t.coverTo}
                </span>
                <span className="font-sans text-sm tracking-wide text-champagne-light sm:text-base">
                  {displayName}
                </span>
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <WeddingMusicPlayer lang={lang} />
            <div
              role="group"
              aria-label="Language"
              className="inline-flex shrink-0 items-center rounded-full border border-champagne/25 bg-forest-deep/55 p-0.5 backdrop-blur-sm"
            >
              {(["id", "en"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  aria-pressed={lang === code}
                  className={`min-h-[32px] min-w-[34px] rounded-full px-2.5 text-[11px] font-medium uppercase tracking-wider transition-colors ${
                    lang === code
                      ? "bg-champagne text-forest-deep"
                      : "text-champagne/80 hover:text-champagne-light"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Left / Right Slideshow Arrows (Desktop & Tablet) */}
      {slideIndex > 0 && (
        <button
          type="button"
          onClick={prevSlide}
          aria-label="Previous slide"
          className="fixed left-3 top-1/2 z-30 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-champagne/25 bg-forest-deep/55 text-champagne backdrop-blur-sm transition-all hover:scale-105 hover:bg-forest-deep/80 sm:inline-flex"
        >
          <ChevronLeft className="h-6 w-6" />
        </button>
      )}
      {slideIndex > 0 && slideIndex < TOTAL_SLIDES - 1 && (
        <button
          type="button"
          onClick={nextSlide}
          aria-label="Next slide"
          className="fixed right-3 top-1/2 z-30 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-champagne/25 bg-forest-deep/55 text-champagne backdrop-blur-sm transition-all hover:scale-105 hover:bg-forest-deep/80 sm:inline-flex"
        >
          <ChevronRight className="h-6 w-6" />
        </button>
      )}

      {/* Foreground Slide Content — Pure Opacity Crossfade (Zero Asset Jumping!) */}
      <div className="relative z-20 flex min-h-0 flex-1 w-full items-center justify-center">
        <AnimatePresence mode="wait">
          {slideIndex === 0 && (
            <motion.section
              key="slide-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.38, ease: "easeInOut" }}
              aria-label="Cover slide"
              className="flex h-full w-full flex-col items-center justify-center px-6 text-center"
            >
              <WeddingCountdown targetDate={event.dateISO} lang={lang} />

              {/* Giant Painterly Crimson Lily + Centered Pollen + Symmetrical A / S Monogram */}
              <div className="cover-lily-size relative flex aspect-square w-[min(86vw,470px)] items-center justify-center">
                <img
                  src="/images/ornaments/lily-red.webp"
                  alt=""
                  aria-hidden="true"
                  fetchPriority="high"
                  decoding="async"
                  className={`h-full w-full object-contain opacity-95 drop-shadow-[0_18px_36px_rgba(0,0,0,0.42)] ${
                    !prefersReducedMotion ? "lily-spin" : ""
                  }`}
                />
                {/* Mathematically centered 3-column real Sloop Script monogram over the lily heart */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 grid grid-cols-[1fr_auto_1fr] items-center"
                >
                  <span
                    className="justify-self-end pr-3 font-sloop text-champagne-light drop-shadow-[0_4px_16px_rgba(24,35,27,0.75)] sm:pr-5"
                    style={{
                      fontSize: "clamp(5.2rem, 16vw, 9.8rem)",
                      lineHeight: 0.85,
                      position: "relative",
                      left: "clamp(-52px, -6vw, -24px)",
                    }}
                  >
                    S
                  </span>
                  <img
                    src="/images/ornaments/lily-line-small.webp"
                    alt=""
                    decoding="async"
                    className="w-[clamp(28px,5.2vw,48px)] opacity-92"
                  />
                  <span
                    className="justify-self-start pl-3 font-sloop text-champagne-light drop-shadow-[0_4px_16px_rgba(24,35,27,0.75)] sm:pl-5"
                    style={{
                      fontSize: "clamp(5.2rem, 16vw, 9.8rem)",
                      lineHeight: 0.85,
                      position: "relative",
                      left: "clamp(-24px, -2vw, -12px)",
                    }}
                  >
                    A
                  </span>
                </div>
              </div>

              <p className="mt-2 flex flex-col items-center font-sans text-[clamp(0.85rem,1.7vw,1.1rem)] uppercase tracking-[0.26em] text-champagne/92 leading-snug">
                <span>{t.coverSubtitle}</span>
                <span className="mt-0.5 whitespace-nowrap text-[clamp(1rem,2.1vw,1.35rem)] tracking-[0.26em] text-champagne-light">
                  Salma &amp; Aby
                </span>
              </p>

              <div className="mt-4 flex flex-col items-center">
                <p className="font-sans text-[11px] uppercase tracking-[0.26em] text-champagne-muted">
                  {t.coverTo}
                </p>
                <h1 className="mt-1 font-sans text-[clamp(1.35rem,3.6vw,2.1rem)] font-normal leading-tight tracking-[0.04em] text-champagne-light drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)]">
                  {displayName}
                </h1>
              </div>

              <button
                type="button"
                onClick={nextSlide}
                className="group mt-5 inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-full border border-champagne/45 bg-crimson px-8 py-3 text-sm font-medium uppercase tracking-[0.16em] text-champagne-light shadow-[0_12px_32px_rgba(0,0,0,0.4)] transition-all hover:bg-crimson-deep active:scale-[0.98]"
              >
                <MailOpen className="h-4 w-4 transition-transform group-hover:-translate-y-0.5" />
                <span>{t.coverOpenBtn}</span>
              </button>
            </motion.section>
          )}

          {slideIndex === 1 && (
            <motion.section
              key="slide-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.38, ease: "easeInOut" }}
              aria-label="Couple slide"
              className="relative flex h-full w-full flex-col justify-center px-6 sm:px-16"
            >
              <span
                aria-hidden="true"
                className="font-sans tabular-nums pointer-events-none absolute top-1 left-1/2 -translate-x-1/2 text-[clamp(1rem,2vw,1.6rem)] tracking-[0.18em] text-champagne/90"
              >
                {event.dateDot}
              </span>

              <motion.img
                src="/images/photos/couple-cutout.png"
                alt=""
                aria-hidden="true"
                initial={{
                  x: "-50%",
                  y: prefersReducedMotion ? 0 : "100%",
                }}
                animate={{ x: "-50%", y: 0 }}
                exit={{
                  x: "-50%",
                  y: prefersReducedMotion ? 0 : "100%",
                }}
                transition={{
                  duration: prefersReducedMotion ? 0.15 : 0.9,
                  ease: GALLERY_EASE,
                }}
                className="pointer-events-none absolute -bottom-8 left-1/2 z-0 h-[min(40dvh,360px)] w-[min(54vw,360px)] object-contain object-bottom opacity-50 sm:h-[min(52dvh,420px)] sm:w-[min(88vw,420px)] sm:opacity-90 md:-bottom-60 md:h-[min(62dvh,560px)] md:w-[min(94vw,560px)] md:opacity-40"
              />

              <div className="relative z-10 mx-auto flex w-full max-w-[980px] flex-col gap-8 sm:gap-12">
                <div className="flex flex-col items-end text-right">
                  <div className="flex items-baseline justify-end">
                    <span
                      className="font-sloop text-champagne-light leading-none"
                      style={{
                        fontSize: "clamp(4rem, 10.5vw, 8rem)",
                        marginRight: "0.22em",
                      }}
                    >
                      {couple.brideDropCap}
                    </span>
                    <span
                      className="editorial-tall text-champagne-light"
                      style={{ fontSize: "clamp(2.4rem, 6.6vw, 5.2rem)" }}
                    >
                      {couple.brideFirstRest}
                    </span>
                  </div>
                  <h2
                    className="editorial-tall -mt-1 text-champagne-light"
                    style={{ fontSize: "clamp(2.2rem, 6.2vw, 4.9rem)" }}
                  >
                    {couple.brideRestName}
                  </h2>
                  <p className="mt-2 max-w-[38ch] font-sans text-[clamp(0.65rem,1.2vw,0.88rem)] font-medium uppercase tracking-[0.14em] text-champagne/88">
                    {brideParents}
                  </p>
                </div>

                <div className="flex flex-col items-start text-left">
                  <div className="flex items-baseline gap-4 sm:gap-7">
                    <span
                      className="editorial-tall text-champagne-light"
                      style={{ fontSize: "clamp(2.4rem, 6.6vw, 5.2rem)" }}
                    >
                      {couple.groomFirstLine}
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-script text-champagne leading-none"
                      style={{ fontSize: "clamp(3rem, 7.6vw, 6rem)" }}
                    >
                      &amp;
                    </span>
                  </div>
                  <div className="-mt-1 flex items-baseline">
                    <span
                      className="font-sloop text-champagne-light leading-[0.78]"
                      style={{
                        fontSize: "clamp(4rem, 10.5vw, 8rem)",
                      }}
                    >
                      {couple.groomDropCap}
                    </span>
                    <h2
                      className="editorial-tall text-champagne-light"
                      style={{
                        fontSize: "clamp(2.2rem, 6.2vw, 4.9rem)",
                        marginLeft: "0.24em",
                      }}
                    >
                      {couple.groomRestName}
                    </h2>
                  </div>
                  <p className="-mt-1 sm:-mt-2 max-w-[40ch] font-sans text-[clamp(0.65rem,1.2vw,0.88rem)] font-medium uppercase tracking-[0.14em] text-champagne/88">
                    {groomParents}
                  </p>
                </div>
              </div>
            </motion.section>
          )}

          {slideIndex === 2 && (
            <motion.section
              key="slide-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.38, ease: "easeInOut" }}
              aria-label="Photo gallery"
              className="flex h-full w-full items-center justify-center px-6 sm:px-14"
            >
              <div className="flex w-full max-w-[1120px] flex-col items-center gap-[clamp(6px,1.3dvh,14px)]">
                <div className="shrink-0 text-center md:-translate-y-4">
                  <p className="font-sans text-[clamp(0.62rem,1vw,0.78rem)] uppercase tracking-[0.28em] text-champagne-muted">
                    {lang === "id" ? "KISAH KAMI" : "OUR STORY"}
                  </p>
                  <h2 className="mt-1 font-script text-[clamp(2rem,5vw,3.4rem)] leading-none text-champagne-light">
                    Moments of Us
                  </h2>
                </div>

                <div
                  role="group"
                  aria-roledescription="carousel"
                  aria-label={
                    lang === "id" ? "Galeri foto berputar" : "Rotating photo gallery"
                  }
                  className="relative flex h-[min(45dvh,420px)] w-full max-w-[1120px] shrink-0 items-center justify-center sm:h-[min(48dvh,450px)] md:h-[min(50dvh,460px)]"
                  style={{ perspective: "1100px" }}
                >
                  <AnimatePresence
                    initial={false}
                    custom={{
                      dir: galleryDirection,
                      spread: gallerySpread,
                      position: 0,
                    }}
                  >
                    {([-1, 0, 1] as const).map((position) => {
                      const index =
                        (galleryIndex + position + GALLERY_PHOTOS.length) %
                        GALLERY_PHOTOS.length;
                      const photo = GALLERY_PHOTOS[index];
                      const isActive = position === 0;

                      return (
                        <motion.button
                          key={photo.src}
                          custom={{
                            dir: galleryDirection,
                            spread: gallerySpread,
                            position,
                          }}
                          variants={galleryCardVariants}
                          initial="enter"
                          animate="center"
                          exit="exit"
                          type="button"
                          aria-label={
                            lang === "id"
                              ? `Tampilkan foto ${index + 1}`
                              : `Show photo ${index + 1}`
                          }
                          aria-pressed={isActive}
                          onClick={() =>
                            selectGalleryPhoto(
                              index,
                              position === 0 ? undefined : position
                            )
                          }
                          transition={{
                            duration: prefersReducedMotion ? 0.15 : 0.82,
                            ease: GALLERY_EASE,
                          }}
                          className="gallery-photo-card absolute aspect-[2/3] w-[clamp(180px,46vw,280px)] appearance-none rounded-[1.35rem] border border-champagne/45 bg-forest-deep/80 p-1.5 shadow-[0_18px_38px_rgba(0,0,0,0.48)] sm:aspect-[3/4] sm:w-[clamp(200px,32vw,240px)] md:aspect-[3/4] md:w-[clamp(280px,24vw,320px)]"
                          style={{
                            zIndex: isActive ? 3 : 1,
                            transformStyle: "preserve-3d",
                            backfaceVisibility: "hidden",
                            willChange: "transform, opacity",
                          }}
                        >
                          <PhotoFrame
                            src={photo.src}
                            placeholderSrc={photo.placeholderSrc}
                            alt={photo.alt}
                            priority={isActive}
                            className="h-full w-full rounded-[1rem] object-cover"
                          />
                        </motion.button>
                      );
                    })}
                  </AnimatePresence>
                </div>

                {/* Fixed-height caption slot so multi-line text never shifts the carousel above */}
                <div className="flex h-[6.25rem] w-full max-w-[min(86vw,34rem)] shrink-0 items-center justify-center overflow-hidden sm:h-[4.75rem] md:h-[4.5rem]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.p
                      key={galleryIndex}
                      initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -5 }}
                      transition={{
                        duration: prefersReducedMotion ? 0.1 : 0.3,
                        ease: GALLERY_EASE,
                      }}
                      aria-live="polite"
                      className="text-center font-sans text-[clamp(0.74rem,1.2vw,0.92rem)] leading-snug tracking-[0.04em] text-champagne/90"
                    >
                      {GALLERY_PHOTOS[galleryIndex].caption[lang]}
                    </motion.p>
                  </AnimatePresence>
                </div>

                <p className="shrink-0 font-sans text-[0.65rem] uppercase tracking-[0.2em] text-champagne/75">
                  SALMA &amp; ABY · {event.dateDot}
                </p>
              </div>
            </motion.section>
          )}

          {slideIndex === 3 && (
            <motion.section
              key="slide-3"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.38, ease: "easeInOut" }}
              aria-label="Event details slide"
              className="relative flex h-full w-full flex-col items-center justify-between px-6 py-1 text-center sm:px-14"
            >
              {/* Top Header */}
              <div className="mt-[clamp(2.5rem,7dvh,3.5rem)] flex flex-col items-center sm:mt-0">
                <p className="font-sans text-[clamp(0.65rem,1.3vw,0.88rem)] font-medium uppercase tracking-[0.24em] text-champagne-light/95 drop-shadow-[0_1px_5px_rgba(0,0,0,0.5)]">
                  {t.eventEyebrow}
                </p>

                <svg
                  viewBox="0 0 380 80"
                  className="mt-0.5 h-[clamp(48px,9.5vh,80px)] w-[min(90vw,400px)] overflow-visible"
                  role="img"
                  aria-label="The Wedding of Salma and Aby"
                >
                  <defs>
                    <path
                      id="slide-arc-top"
                      d="M 28,52 Q 190,8 352,52"
                      fill="none"
                    />
                    <path
                      id="slide-arc-bot"
                      d="M 38,76 Q 190,34 342,76"
                      fill="none"
                    />
                  </defs>
                  <text
                    fill="#FAF1DD"
                    className="font-sans"
                    fontSize="20"
                    letterSpacing="3.4"
                  >
                    <textPath
                      href="#slide-arc-top"
                      startOffset="50%"
                      textAnchor="middle"
                    >
                      {t.eventHeading}
                    </textPath>
                  </text>
                  <text
                    fill="#FAF1DD"
                    className="font-sans"
                    fontSize="21"
                    letterSpacing="4.2"
                  >
                    <textPath
                      href="#slide-arc-bot"
                      startOffset="50%"
                      textAnchor="middle"
                    >
                      SALMA &amp; ABY
                    </textPath>
                  </text>
                </svg>

                <p className="mt-1 font-sans text-[clamp(0.95rem,2vw,1.35rem)] font-normal uppercase tracking-[0.2em] text-champagne-light drop-shadow-[0_2px_8px_rgba(0,0,0,0.55)]">
                  {dateDisplay}
                </p>
              </div>

              {/* Middle Sessions — Locked to exact 50%/50% center of the crimson lily for ALL guest types (both, akad, resepsi) */}
              <div className="pointer-events-none relative z-20 flex w-full flex-1 items-center justify-center px-4 sm:fixed sm:inset-0 sm:w-auto sm:flex-none">
                <div className="flex w-full max-w-[760px] items-center justify-center">
                  {isBoth ? (
                    <div className="event-details-sessions flex w-full flex-col items-center gap-8 sm:grid sm:grid-cols-[1fr_clamp(64px,13vw,150px)_1fr] sm:gap-0">
                      <div className="flex flex-col items-center">
                        <h3 className="font-sans text-[clamp(0.78rem,3.8vw,1.38rem)] font-normal uppercase tracking-[0.12em] text-champagne-light drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] sm:text-[clamp(0.95rem,2vw,1.38rem)] sm:tracking-[0.16em]">
                          {lang === "id"
                            ? event.sessions.akad.titleId
                            : event.sessions.akad.titleEn}
                        </h3>
                        <p className="mt-1.5 whitespace-nowrap tabular-nums font-sans text-[clamp(0.82rem,1.55vw,1.1rem)] font-normal tracking-[0.1em] text-champagne-light/95 drop-shadow-[0_1px_5px_rgba(0,0,0,0.65)]">
                          {event.sessions.akad.time}
                        </p>
                      </div>

                      <div aria-hidden="true" className="hidden md:block" />

                      <div className="flex flex-col items-center">
                        <h3 className="font-sans text-[clamp(0.78rem,3.8vw,1.38rem)] font-normal uppercase tracking-[0.12em] text-champagne-light drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] sm:text-[clamp(0.95rem,2vw,1.38rem)] sm:tracking-[0.16em]">
                          {lang === "id"
                            ? event.sessions.resepsi.titleId
                            : event.sessions.resepsi.titleEn}
                        </h3>
                        <p className="mt-1.5 whitespace-nowrap tabular-nums font-sans text-[clamp(0.82rem,1.55vw,1.1rem)] font-normal tracking-[0.1em] text-champagne-light/95 drop-shadow-[0_1px_5px_rgba(0,0,0,0.65)]">
                          {event.sessions.resepsi.time}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="grid w-full max-w-[680px] grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-8">
                      <img
                        src="/images/ornaments/lily-line-small.webp"
                        alt=""
                        aria-hidden="true"
                        decoding="async"
                        className="justify-self-end w-[clamp(26px,4.8vw,44px)] opacity-90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]"
                      />
                      <div className="flex flex-col items-center px-2">
                        <h3 className="whitespace-nowrap font-sans text-[clamp(1rem,2.2vw,1.48rem)] font-normal uppercase tracking-[0.18em] text-champagne-light drop-shadow-[0_2px_6px_rgba(0,0,0,0.7)]">
                          {lang === "id"
                            ? singleSession.titleId
                            : singleSession.titleEn}
                        </h3>
                        <p className="mt-1.5 whitespace-nowrap tabular-nums font-sans text-[clamp(0.86rem,1.65vw,1.18rem)] font-normal tracking-[0.12em] text-champagne-light/95 drop-shadow-[0_1px_5px_rgba(0,0,0,0.7)]">
                          {singleSession.time}
                        </p>
                      </div>
                      <img
                        src="/images/ornaments/lily-line-small.webp"
                        alt=""
                        aria-hidden="true"
                        decoding="async"
                        className="justify-self-start w-[clamp(26px,4.8vw,44px)] opacity-90 drop-shadow-[0_2px_6px_rgba(0,0,0,0.4)]"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Bottom Venue + QR */}
              <div className="event-details-venue mb-[clamp(3rem,8dvh,4rem)] flex w-full max-w-[360px] items-center justify-between gap-3 rounded-2xl border border-champagne/25 bg-forest-deep/45 px-3 py-2 backdrop-blur-sm md:mb-0 md:w-auto md:max-w-none md:flex-col md:items-center md:gap-2 md:rounded-none md:border-0 md:bg-transparent md:px-0 md:py-0 md:pb-1 md:backdrop-blur-none">
                <div className="min-w-0 flex-1 text-center drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] md:flex-none">
                  <p className="font-sans text-[clamp(0.82rem,1.8vw,1.22rem)] font-normal uppercase leading-tight tracking-[0.1em] text-champagne-light md:text-[clamp(0.95rem,1.8vw,1.22rem)] md:tracking-[0.18em]">
                    {venue.nameLine1} {venue.nameLine2}
                  </p>
                  <p className="mt-1 max-w-none font-sans text-[clamp(0.62rem,1.2vw,0.8rem)] font-medium uppercase tracking-[0.12em] leading-snug text-champagne-light/92 md:max-w-[40ch]">
                    {venue.addressLine1} {venue.addressLine2}{" "}
                    {venue.addressLine3}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveModal("venue")}
                  aria-label={t.venueOpenMaps}
                  className="shrink-0 rounded-xl bg-champagne-light/95 p-1.5 shadow-[0_8px_22px_rgba(0,0,0,0.45)] transition-transform hover:scale-105 active:scale-95"
                >
                  <img
                    src={venue.qrAsset}
                    alt="Google Maps QR Code"
                    className="h-[clamp(56px,9vh,72px)] w-[clamp(56px,9vh,72px)] object-contain md:h-[clamp(56px,11vh,86px)] md:w-[clamp(56px,11vh,86px)]"
                  />
                </button>
              </div>
            </motion.section>
          )}

          {slideIndex === 4 && (
            <motion.section
              key="slide-4"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.38, ease: "easeInOut" }}
              aria-label="Wishes and gifts page"
              className="h-full w-full"
            >
              <WishesAndGiftsPage
                wishes={wishes}
                lang={lang}
                autoScroll={!prefersReducedMotion}
              />
            </motion.section>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Controls: Subtle Slide Hint on Cover | ActionDock on Invitation Slides */}
      <footer className="relative z-30 mx-auto flex w-full max-w-[640px] flex-col items-center gap-2 pt-1">
        {slideIndex > 0 ? (
          <div className="flex w-full items-center justify-center gap-2">
            {/* Mobile Prev Button */}
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-champagne/25 bg-[#1d2820]/85 text-champagne backdrop-blur-md sm:hidden"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <ActionDock
              lang={lang}
              hasResponded={Boolean(guest.rsvpStatus)}
              onOpenModal={setActiveModal}
            />

            {/* Mobile Next Button (keeps matching w-12 spacer on final slide so ActionDock never shifts) */}
            {slideIndex < TOTAL_SLIDES - 1 ? (
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-champagne/25 bg-[#1d2820]/85 text-champagne backdrop-blur-md sm:hidden"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            ) : (
              <div
                aria-hidden="true"
                className="h-12 w-12 shrink-0 sm:hidden"
              />
            )}
          </div>
        ) : (
          <p className="text-[11px] uppercase tracking-[0.22em] text-champagne/65 sm:hidden">
            {lang === "id"
              ? "Geser atau ketuk untuk melanjutkan"
              : "Swipe or tap to continue"}
          </p>
        )}
      </footer>

      {/* Shared Modals */}
      <RsvpModal
        open={activeModal === "rsvp"}
        onClose={() => setActiveModal(null)}
        guest={guest}
        lang={lang}
        onSubmitted={(updated) => {
          setGuest((prev) => ({
            ...prev,
            name: updated.name || prev.name,
            rsvpStatus: updated.attendance,
            attendingPax: updated.pax,
            attendingSession: updated.session,
            message: updated.message,
          }));
        }}
        onAddWish={(wish) => setWishes((prev) => [wish, ...prev])}
      />

      <VenueModal
        open={activeModal === "venue"}
        onClose={() => setActiveModal(null)}
        invitedSessions={guest.invitedSessions}
        lang={lang}
      />

      <GiftModal
        open={activeModal === "gift"}
        onClose={() => setActiveModal(null)}
        lang={lang}
      />

      <WishesModal
        open={activeModal === "wishes"}
        onClose={() => setActiveModal(null)}
        wishes={wishes}
        lang={lang}
      />

      <CheckInPassModal
        open={activeModal === "checkin"}
        onClose={() => setActiveModal(null)}
        guest={guest}
        lang={lang}
      />
    </main>
  );
}
