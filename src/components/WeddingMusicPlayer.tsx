"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Music2, Pause, Play } from "lucide-react";
import type { Language } from "@/lib/types";

interface WeddingMusicPlayerProps {
  lang: Language;
}

export function WeddingMusicPlayer({ lang }: WeddingMusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const shouldResumeRef = useRef(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isIndonesian = lang === "id";

  const startPlayback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      await audio.play();
      setIsPlaying(true);
      setError(null);
    } catch {
      setIsPlaying(false);
      setError(
        isIndonesian
          ? "Musik otomatis diblokir. Tekan putar untuk memulai."
          : "Autoplay was blocked. Press play to start the music.",
      );
    }
  }, [isIndonesian]);

  useEffect(() => {
    void startPlayback();

    const syncPlaybackWithVisibility = () => {
      const audio = audioRef.current;
      if (document.visibilityState === "hidden") {
        if (audio && !audio.paused) shouldResumeRef.current = true;
        audio?.pause();
        setIsPlaying(false);
      } else if (shouldResumeRef.current) {
        void startPlayback();
      }
    };

    document.addEventListener("visibilitychange", syncPlaybackWithVisibility);
    return () =>
      document.removeEventListener(
        "visibilitychange",
        syncPlaybackWithVisibility,
      );
  }, [startPlayback]);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      shouldResumeRef.current = false;
      audio.pause();
      setIsPlaying(false);
      return;
    }

    shouldResumeRef.current = true;
    await startPlayback();
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <audio
        ref={audioRef}
        src="/music/wedding.mp3"
        preload="auto"
        loop
      />
      <button
        type="button"
        onClick={togglePlayback}
        aria-label={
          isPlaying
            ? isIndonesian
              ? "Jeda musik"
              : "Pause music"
            : isIndonesian
              ? "Putar musik"
              : "Play music"
        }
        aria-pressed={isPlaying}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-full border border-champagne/25 bg-[#1d2820]/88 px-4 text-[10px] font-medium uppercase tracking-[0.16em] text-champagne/90 shadow-md backdrop-blur-md transition-colors hover:bg-champagne/10 hover:text-champagne-light"
      >
        <Music2 className="h-4 w-4" />
        {isPlaying ? (
          <Pause className="h-3.5 w-3.5" />
        ) : (
          <Play className="h-3.5 w-3.5" />
        )}
        <span>
          {isPlaying
            ? isIndonesian
              ? "Jeda musik"
              : "Pause music"
            : isIndonesian
              ? "Putar musik"
              : "Play music"}
        </span>
      </button>
      {error && (
        <p role="status" className="text-center text-[10px] text-champagne/75">
          {error}
        </p>
      )}
    </div>
  );
}
