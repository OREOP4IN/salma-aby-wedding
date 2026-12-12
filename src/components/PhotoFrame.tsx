"use client";

import React, { useEffect, useState } from "react";

interface PhotoFrameProps {
  src: string;
  placeholderSrc: string;
  alt: string;
  className: string;
  style?: React.CSSProperties;
  priority?: boolean;
}

export function PhotoFrame({
  src,
  placeholderSrc,
  alt,
  className,
  style,
  priority = false,
}: PhotoFrameProps) {
  const [imageSrc, setImageSrc] = useState(src);

  useEffect(() => {
    setImageSrc(src);
  }, [src]);

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      style={style}
      decoding="async"
      loading={priority ? "eager" : "lazy"}
      draggable={false}
      onError={() => {
        if (imageSrc !== placeholderSrc) setImageSrc(placeholderSrc);
      }}
    />
  );
}
