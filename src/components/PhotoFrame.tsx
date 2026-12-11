"use client";

import React, { useState } from "react";

interface PhotoFrameProps {
  src: string;
  placeholderSrc: string;
  alt: string;
  className: string;
  style?: React.CSSProperties;
}

export function PhotoFrame({
  src,
  placeholderSrc,
  alt,
  className,
  style,
}: PhotoFrameProps) {
  const [imageSrc, setImageSrc] = useState(src);

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      style={style}
      onError={() => {
        if (imageSrc !== placeholderSrc) setImageSrc(placeholderSrc);
      }}
    />
  );
}
