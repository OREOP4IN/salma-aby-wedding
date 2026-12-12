"use client";

import React from "react";

// Barely-noticeable organic micro-dust motes (tiny irregular specks, ultra-low opacity)
const DUST_MOTES: Array<{
  id: number;
  left: string;
  top: string;
  w: number;
  h: number;
  radius: string;
  duration: string;
  delay: string;
  blur: number;
}> = [
  { id: 1, left: "9%", top: "22%", w: 3, h: 2, radius: "45% 55% 60% 40%", duration: "16s", delay: "0s", blur: 1 },
  { id: 2, left: "18%", top: "68%", w: 4, h: 2.5, radius: "60% 40% 45% 55%", duration: "19s", delay: "-4s", blur: 1.4 },
  { id: 3, left: "27%", top: "36%", w: 2.5, h: 2, radius: "50% 60% 40% 50%", duration: "14s", delay: "-7s", blur: 0.9 },
  { id: 4, left: "34%", top: "82%", w: 3.5, h: 2.5, radius: "40% 60% 55% 45%", duration: "21s", delay: "-2s", blur: 1.5 },
  { id: 5, left: "44%", top: "17%", w: 3, h: 2, radius: "55% 45% 50% 50%", duration: "17s", delay: "-9s", blur: 1.1 },
  { id: 6, left: "53%", top: "58%", w: 2.5, h: 2.5, radius: "42% 58% 48% 52%", duration: "15s", delay: "-5s", blur: 1 },
  { id: 7, left: "61%", top: "29%", w: 4, h: 2, radius: "65% 35% 50% 50%", duration: "20s", delay: "-11s", blur: 1.4 },
  { id: 8, left: "69%", top: "77%", w: 3, h: 2, radius: "48% 52% 62% 38%", duration: "18s", delay: "-1.5s", blur: 1.1 },
  { id: 9, left: "77%", top: "45%", w: 3.5, h: 2.5, radius: "52% 48% 40% 60%", duration: "22s", delay: "-6s", blur: 1.3 },
  { id: 10, left: "84%", top: "19%", w: 2.5, h: 2, radius: "58% 42% 55% 45%", duration: "15s", delay: "-8s", blur: 1 },
  { id: 11, left: "90%", top: "64%", w: 3.5, h: 2, radius: "45% 55% 42% 58%", duration: "19s", delay: "-3.5s", blur: 1.2 },
  { id: 12, left: "14%", top: "49%", w: 3, h: 2, radius: "60% 40% 52% 48%", duration: "17s", delay: "-10s", blur: 1.1 },
  { id: 13, left: "49%", top: "86%", w: 2.5, h: 2, radius: "46% 54% 58% 42%", duration: "16s", delay: "-12s", blur: 1 },
  { id: 14, left: "73%", top: "13%", w: 3, h: 2, radius: "54% 46% 44% 56%", duration: "18s", delay: "-7.5s", blur: 1.2 },
];

export function AtmosphericOverlay() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[15] overflow-hidden select-none"
    >
      {/* 1. Gentle warm-forest perimeter vignette (keeps colors rich, never grey) */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 88% 84% at 50% 50%, transparent 58%, rgba(15, 25, 17, 0.22) 100%)",
        }}
      />

      {/* 2. Separate mobile/desktop warm-tinted tiled film grain overlay */}
      <div className="canva-grain-overlay absolute inset-0 transform-gpu" />

      {/* 3. Ultra-subtle organic drifting dust motes (radial bokeh — zero live GPU blur passes) */}
      <div className="canva-particles-layer absolute inset-0">
        {DUST_MOTES.map((m) => (
          <span
            key={m.id}
            className="canva-particle absolute"
            style={{
              left: m.left,
              top: m.top,
              width: `${m.w + m.blur * 3}px`,
              height: `${m.h + m.blur * 3}px`,
              borderRadius: m.radius,
              background:
                "radial-gradient(circle, rgba(246, 228, 188, 0.92) 0%, rgba(246, 228, 188, 0.32) 48%, transparent 74%)",
              animationDuration: m.duration,
              animationDelay: m.delay,
            }}
          />
        ))}
      </div>
    </div>
  );
}
