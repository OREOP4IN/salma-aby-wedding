"use client";

import React from "react";

export function BotanicalBorder() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none transform-gpu"
    >
      {/* Top-Left Corner Roses */}
      <img
        src="/images/florals/roses-corner-tl.webp"
        alt=""
        decoding="async"
        className="absolute -top-3 -left-3 z-[2] w-[clamp(155px,29vw,370px)] h-auto opacity-95 drop-shadow-[0_10px_24px_rgba(16,24,18,0.4)]"
      />

      {/* Top-Right Corner Roses */}
      <img
        src="/images/florals/roses-corner-tr.webp"
        alt=""
        decoding="async"
        className="absolute -top-3 -right-3 z-[2] w-[clamp(155px,29vw,370px)] h-auto opacity-95 drop-shadow-[0_10px_24px_rgba(16,24,18,0.4)]"
      />

      {/* Bottom-Left Corner Roses (mirrored from br) */}
      <img
        src="/images/florals/roses-corner-br.webp"
        alt=""
        decoding="async"
        className="absolute -bottom-3 -left-3 z-[2] w-[clamp(155px,29vw,370px)] h-auto -scale-x-100 opacity-95 drop-shadow-[0_10px_24px_rgba(16,24,18,0.4)]"
      />

      {/* Bottom-Right Corner Roses */}
      <img
        src="/images/florals/roses-corner-br.webp"
        alt=""
        decoding="async"
        className="absolute -bottom-3 -right-3 z-[2] w-[clamp(155px,29vw,370px)] h-auto opacity-95 drop-shadow-[0_10px_24px_rgba(16,24,18,0.4)]"
      />

      {/* Left Edge Floral Cluster */}
      <img
        src="/images/florals/flowers-edge-left.webp"
        alt=""
        decoding="async"
        className="absolute top-1/2 -left-3 z-[2] w-[clamp(62px,11.5vw,165px)] -translate-y-1/2 opacity-92"
      />

      {/* Right Edge Floral Cluster */}
      <img
        src="/images/florals/flowers-edge-right.webp"
        alt=""
        decoding="async"
        className="absolute top-1/2 -right-3 z-[2] w-[clamp(62px,11.5vw,165px)] -translate-y-1/2 opacity-92"
      />

      {/* Bottom Floral Meadow Strip — pushed down so only the top half peeks up */}
      <img
        src="/images/florals/flowers-bottom.webp"
        alt=""
        decoding="async"
        className="absolute bottom-0 left-1/2 z-[2] w-[clamp(320px,76vw,920px)] -translate-x-1/2 translate-y-[48%] opacity-95"
      />
    </div>
  );
}
