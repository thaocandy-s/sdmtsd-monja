"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "next-intl";

/* Festival music (matsuri-bayashi) background sound, added the same way as
   the JANJIRA site's relaxing sound: browsers block sound before the first
   touch, so playback starts on the visitor's first tap/click/key press
   anywhere on the page, fades in gently, loops, and keeps playing until
   the visitor stops it with this button. Once stopped by the visitor, it
   does not restart on later touches.
   Track: "祭囃子" (Festival Drums and Flutes) — Nihonichi Free BGM,
   commercial use OK, no credit required. https://nihonichi-bgm.com */
const TARGET_VOLUME = 0.5;
const FADE_STEPS = 24;
const FADE_INTERVAL_MS = 50;

export function FestivalMusic() {
  const locale = useLocale();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const userStoppedRef = useRef(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio("/audio/matsuri-bayashi.mp3");
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audioRef.current = audio;

    const fadeTo = (target: number, done?: () => void) => {
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
      const step = (target - audio.volume) / FADE_STEPS;
      if (step === 0) {
        done?.();
        return;
      }
      fadeTimerRef.current = setInterval(() => {
        const v = audio.volume + step;
        if ((step > 0 && v >= target) || (step < 0 && v <= target)) {
          audio.volume = target;
          if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
          fadeTimerRef.current = null;
          done?.();
        } else {
          audio.volume = Math.max(0, Math.min(1, v));
        }
      }, FADE_INTERVAL_MS);
    };

    const startSound = () => {
      audio.play().catch(() => {
        /* blocked before first touch: stay silent */
      });
    };

    const onPlay = () => {
      setPlaying(true);
      fadeTo(TARGET_VOLUME);
    };
    const onPause = () => setPlaying(false);
    audio.addEventListener("play", onPlay);
    audio.addEventListener("pause", onPause);

    const firstTouch = (e: Event) => {
      if (buttonRef.current?.contains(e.target as Node)) return;
      if (audio.paused && !userStoppedRef.current) startSound();
    };
    window.addEventListener("pointerdown", firstTouch);
    window.addEventListener("touchstart", firstTouch);
    window.addEventListener("keydown", firstTouch);

    startSound();

    return () => {
      window.removeEventListener("pointerdown", firstTouch);
      window.removeEventListener("touchstart", firstTouch);
      window.removeEventListener("keydown", firstTouch);
      audio.removeEventListener("play", onPlay);
      audio.removeEventListener("pause", onPause);
      if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
      audio.pause();
      audioRef.current = null;
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      userStoppedRef.current = true;
      const fadeTimer = fadeTimerRef.current;
      if (fadeTimer) clearInterval(fadeTimer);
      const step = (0 - audio.volume) / FADE_STEPS;
      if (step === 0) {
        audio.pause();
        return;
      }
      fadeTimerRef.current = setInterval(() => {
        const v = audio.volume + step;
        if (v <= 0) {
          audio.volume = 0;
          if (fadeTimerRef.current) clearInterval(fadeTimerRef.current);
          fadeTimerRef.current = null;
          audio.pause();
        } else {
          audio.volume = Math.max(0, Math.min(1, v));
        }
      }, FADE_INTERVAL_MS);
    } else {
      userStoppedRef.current = false;
      audio.play().catch(() => {
        /* stay silent if the browser blocks it */
      });
    }
  };

  const label = locale === "ja" ? "お囃子" : "Festival";

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={toggle}
      aria-pressed={playing}
      aria-label={locale === "ja" ? "祭囃子を再生・停止" : "Play or stop the festival music"}
      className={`fixed bottom-24 left-4 z-40 flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold tracking-widest shadow-lg shadow-black/40 backdrop-blur transition-all duration-300 active:scale-95 lg:bottom-6 lg:left-6 ${
        playing
          ? "border-gold-500/60 bg-background-tertiary/95 text-gold-400"
          : "border-border bg-background-secondary/95 text-foreground hover:border-gold-500/60 hover:text-gold-400"
      }`}
    >
      <span className="text-sm leading-none">{playing ? "❚❚" : "♪"}</span>
      <span>{label}</span>
    </button>
  );
}
