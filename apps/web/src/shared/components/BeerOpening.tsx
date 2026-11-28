"use client";

import { useEffect, useState, type AnimationEvent } from "react";
import styles from "./BeerOpening.module.css";

const FOAM_CLUSTERS = Array.from({ length: 14 }, (_, index) => ({
  left: `${index * 7.7}%`,
  width: `${10 + ((index * 7) % 6)}%`,
  animationDelay: `${(index % 5) * 70}ms`,
}));

export function BeerOpening({ page }: { page: "home" | "beer-art" }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // Keep the original session key for the existing Beer Art opening.
    const seenKey = page === "home" ? "home-beer-opening-seen" : "beer-opening-seen";
    try {
      if (sessionStorage.getItem(seenKey)) return;
      sessionStorage.setItem(seenKey, "1");
    } catch {
      // The opening still plays when session storage is unavailable.
    }
    setVisible(true);
  }, [page]);

  if (!visible) return null;

  const handleAnimationEnd = (event: AnimationEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) setVisible(false);
  };

  return (
    <div className={styles.opening} aria-hidden="true" onAnimationEnd={handleAnimationEnd}>
      <div className={styles.beer} />
      <div className={styles.foam}>
        {FOAM_CLUSTERS.map((cluster) => (
          <span key={cluster.left} style={cluster} />
        ))}
      </div>
    </div>
  );
}
