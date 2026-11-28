"use client";

import styles from "./beer-foam.module.css";

// Deterministic values so SSR and client output match (no Math.random)
const HERO_BUBBLES = Array.from({ length: 24 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  delay: `${-((i * 13) % 90) / 10}s`,
  duration: `${6 + (i % 7)}s`,
  size: `${3 + (i % 5) * 2}px`,
}));

/** Looping rising bubbles; place as the first child of a `position: relative; overflow: hidden` hero. */
export function BeerHeroBubbles() {
  return (
    <div className={styles.heroBubbles} aria-hidden="true">
      {HERO_BUBBLES.map((bubble, i) => (
        <span
          key={i}
          className={styles.bubble}
          style={{
            left: bubble.left,
            width: bubble.size,
            height: bubble.size,
            animationDelay: bubble.delay,
            animationDuration: bubble.duration,
          }}
        />
      ))}
    </div>
  );
}
