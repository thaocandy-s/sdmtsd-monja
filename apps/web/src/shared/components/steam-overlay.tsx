"use client";

import { useEffect, useRef } from "react";

/* Rising steam over the monja photo/video, added the same way as the
   JANJIRA site's falling sakura: a lightweight canvas overlay that runs
   only while it is on screen, respects prefers-reduced-motion, and never
   intercepts touches. Soft white wisps drift up from the bottom of the
   frame, swaying gently (ゆらゆら) and fading out near the top. */

interface Wisp {
  x: number;
  y: number;
  r: number;
  growth: number;
  speed: number;
  swayAmp: number;
  swaySpeed: number;
  phase: number;
  alpha: number;
  maxAlpha: number;
}

export function SteamOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Pre-render one soft round sprite; steam is drawn by stamping it
    // at low alpha with growing size, which keeps the edges feathered.
    const sprite = document.createElement("canvas");
    sprite.width = 256;
    sprite.height = 256;
    const sctx = sprite.getContext("2d");
    if (!sctx) return;
    const grad = sctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, "rgba(255,255,255,0.85)");
    grad.addColorStop(0.4, "rgba(255,255,255,0.38)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, 256, 256);

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const wisps: Wisp[] = [];
    const spawn = () => {
      wisps.push({
        x: w * (0.12 + Math.random() * 0.76),
        y: h + 30 + Math.random() * 30,
        r: 26 + Math.random() * 38,
        growth: 0.25 + Math.random() * 0.35,
        speed: 0.35 + Math.random() * 0.4,
        swayAmp: 10 + Math.random() * 16,
        swaySpeed: 0.004 + Math.random() * 0.005,
        phase: Math.random() * Math.PI * 2,
        alpha: 0,
        maxAlpha: 0.1 + Math.random() * 0.09,
      });
    };

    let raf = 0;
    let last = performance.now();
    let spawnTimer = 0;
    let running = false;

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min(50, now - last);
      last = now;
      spawnTimer += dt;
      if (spawnTimer > 260 && wisps.length < 42) {
        spawnTimer = 0;
        spawn();
      }
      ctx.clearRect(0, 0, w, h);
      for (let i = wisps.length - 1; i >= 0; i--) {
        const p = wisps[i];
        p.y -= p.speed * (dt / 16.7);
        p.r += p.growth * (dt / 16.7);
        p.phase += p.swaySpeed * dt;
        const progress = 1 - p.y / (h + 60);
        const target =
          progress < 0.25
            ? p.maxAlpha * (progress / 0.25)
            : p.maxAlpha * Math.max(0, 1 - (progress - 0.25) / 0.75);
        p.alpha += (target - p.alpha) * 0.04;
        const x = p.x + Math.sin(p.phase) * p.swayAmp;
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.drawImage(sprite, x - p.r, p.y - p.r, p.r * 2, p.r * 2);
        if (p.y < -p.r * 1.6) wisps.splice(i, 1);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        if (visible && !running) {
          running = true;
          last = performance.now();
          raf = requestAnimationFrame(tick);
        } else if (!visible && running) {
          running = false;
          cancelAnimationFrame(raf);
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-10 aspect-video w-full"
    />
  );
}
