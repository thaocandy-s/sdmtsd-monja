"use client";

import { useEffect, useRef, useState } from "react";

/* Realistic beer opening for the home page, replacing the old CSS
   BeerOpening (flat yellow/white shapes). Plays once per session as a
   full-screen video: beer fills the whole frame, creamy foam forms and
   drips, then bubbles rise. Tapping skips it. The video itself lives at
   /video/beer-opening.mp4 (AI-generated to the shop's foam standard:
   no glass in frame, smooth white foam, no condensation). */

export function BeerOpeningVideo() {
  const [visible, setVisible] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem("home-beer-opening-seen")) return;
      sessionStorage.setItem("home-beer-opening-seen", "1");
    } catch {
      // The opening still plays when session storage is unavailable.
    }
    setVisible(true);
  }, []);

  useEffect(() => {
    if (!visible) return;
    const video = videoRef.current;
    if (!video) return;
    video.play().catch(() => {
      // Autoplay blocked: dismiss instead of leaving a frozen frame.
      setVisible(false);
    });
    // Safety net: never trap the visitor behind the opening.
    const fallback = setTimeout(() => setLeaving(true), 12000);
    return () => clearTimeout(fallback);
  }, [visible]);

  useEffect(() => {
    if (!leaving) return;
    const t = setTimeout(() => setVisible(false), 650);
    return () => clearTimeout(t);
  }, [leaving]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      onClick={() => setLeaving(true)}
      className={`fixed inset-0 z-[100] bg-black transition-opacity duration-700 ${
        leaving ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      <video
        ref={videoRef}
        src="/video/beer-opening.mp4"
        muted
        playsInline
        preload="auto"
        onEnded={() => setLeaving(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
