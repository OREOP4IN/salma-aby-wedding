"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Music2, Pause, Play } from "lucide-react";
import type { Language } from "@/lib/types";

interface WeddingMusicPlayerProps {
  lang: Language;
}

export function WeddingMusicPlayer({ lang }: WeddingMusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const userPausedRef = useRef(false);
  const langRef = useRef(lang);
  langRef.current = lang;

  const [isPlaying, setIsPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isIndonesian = lang === "id";

  const attemptPlay = useCallback(async (): Promise<boolean> => {
    const audio = audioRef.current;
    if (!audio || userPausedRef.current) return false;

    try {
      audio.muted = false;
      await audio.play();
      setIsPlaying(true);
      setError(null);
      return true;
    } catch {
      setIsPlaying(false);
      setError(
        langRef.current === "id"
          ? "Musik otomatis diblokir. Ketuk layar atau tombol putar untuk memulai."
          : "Autoplay was blocked. Tap anywhere or press play to start the music."
      );
      return false;
    }
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onPlay = () => {
      setIsPlaying(true);
      setError(null);
    };
    const onPause = () => {
      setIsPlaying(false);
    };

    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    const removeGestureUnlock = () => {
      window.removeEventListener("pointerdown", unlockOnGesture, true);
      window.removeEventListener("touchend", unlockOnGesture, true);
      window.removeEventListener("click", unlockOnGesture, true);
      window.removeEventListener("keydown", unlockOnGesture, true);
    };

    const unlockOnGesture = (event: Event) => {
      if (userPausedRef.current) {
        removeGestureUnlock();
        return;
      }
      if (
        event.target instanceof Node &&
        buttonRef.current?.contains(event.target)
      ) {
        return;
      }

      const currentAudio = audioRef.current;
      if (!currentAudio || !currentAudio.paused) {
        removeGestureUnlock();
        return;
      }

      // Call play() synchronously inside the trusted user gesture (required by iOS Safari & Chrome)
      const playPromise = currentAudio.play();
      if (playPromise) {
        playPromise
          .then(() => {
            setIsPlaying(true);
            setError(null);
            removeGestureUnlock();
          })
          .catch(() => {
            // Keep listeners active until a valid activation gesture succeeds
          });
      }
    };

    const attachGestureUnlock = () => {
      window.addEventListener("pointerdown", unlockOnGesture, true);
      window.addEventListener("touchend", unlockOnGesture, true);
      window.addEventListener("click", unlockOnGesture, true);
      window.addEventListener("keydown", unlockOnGesture, true);
    };

    // 1. Try immediate autoplay on load; if blocked by browser policy, unlock seamlessly on first tap/click
    void attemptPlay().then((started) => {
      if (!started && !userPausedRef.current) {
        attachGestureUnlock();
      }
    });

    // 2. Pause cleanly when tab/app goes to background and resume when returning
    const syncPlaybackWithVisibility = () => {
      const currentAudio = audioRef.current;
      if (!currentAudio) return;

      if (document.visibilityState === "hidden") {
        currentAudio.pause();
      } else if (!userPausedRef.current) {
        void attemptPlay().then((started) => {
          if (!started && !userPausedRef.current) {
            attachGestureUnlock();
          }
        });
      }
    };

    document.addEventListener("visibilitychange", syncPlaybackWithVisibility);

    return () => {
      removeGestureUnlock();
      document.removeEventListener(
        "visibilitychange",
        syncPlaybackWithVisibility
      );
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
    };
  }, [attemptPlay]);

  const togglePlayback = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!audio.paused) {
      userPausedRef.current = true;
      audio.pause();
      setIsPlaying(false);
      return;
    }

    userPausedRef.current = false;
    await attemptPlay();
  };

  return (
    <div className="flex flex-col items-center gap-1">
      <audio
        ref={audioRef}
        src="/music/wedding.mp3"
        preload="auto"
        loop
        playsInline
      />
      <button
        ref={buttonRef}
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
        className="inline-flex h-10 w-10 items-center justify-center gap-0 rounded-full border border-champagne/25 bg-[#1d2820]/88 p-0 text-champagne/90 shadow-md backdrop-blur-md transition-colors hover:bg-champagne/10 hover:text-champagne-light"
      >
        <Music2 className="h-4 w-4" />
        {isPlaying ? (
          <Pause className="h-3.5 w-3.5" />
        ) : (
          <Play className="h-3.5 w-3.5" />
        )}
      </button>
      {error && (
        <p role="status" className="sr-only">
          {error}
        </p>
      )}
    </div>
  );
}
