"use client";

import { PointerEvent as ReactPointerEvent, RefObject, useEffect, useState } from "react";

interface ScrollIndicatorProps {
  viewportRef: RefObject<HTMLElement | null>;
  className?: string;
}

interface ScrollMetrics {
  trackHeight: number;
  thumbHeight: number;
  thumbOffset: number;
  isOverflowing: boolean;
}

export function ScrollIndicator({ viewportRef, className = "" }: ScrollIndicatorProps) {
  const [metrics, setMetrics] = useState<ScrollMetrics>({
    trackHeight: 0,
    thumbHeight: 0,
    thumbOffset: 0,
    isOverflowing: false,
  });

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const updateMetrics = () => {
      const trackHeight = Math.max(0, viewport.clientHeight - 8);
      const scrollableHeight = viewport.scrollHeight - viewport.clientHeight;
      const isOverflowing = scrollableHeight > 1 && trackHeight > 0;
      const thumbHeight = isOverflowing
        ? Math.min(
            trackHeight,
            Math.max(18, (trackHeight * viewport.clientHeight) / viewport.scrollHeight)
          )
        : trackHeight;
      const thumbOffset = isOverflowing
        ? (viewport.scrollTop / scrollableHeight) * (trackHeight - thumbHeight)
        : 0;

      setMetrics({ trackHeight, thumbHeight, thumbOffset, isOverflowing });
    };

    updateMetrics();
    viewport.addEventListener("scroll", updateMetrics, { passive: true });

    const resizeObserver = new ResizeObserver(updateMetrics);
    resizeObserver.observe(viewport);
    if (viewport.firstElementChild) resizeObserver.observe(viewport.firstElementChild);

    const mutationObserver = new MutationObserver(updateMetrics);
    mutationObserver.observe(viewport, { childList: true, subtree: true, characterData: true });

    return () => {
      viewport.removeEventListener("scroll", updateMetrics);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [viewportRef]);

  if (!metrics.isOverflowing) return null;

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const track = event.currentTarget;
    const trackBounds = track.getBoundingClientRect();
    const thumbStart = metrics.thumbOffset;
    const pointerOffset = event.clientY - trackBounds.top;
    const isThumb =
      pointerOffset >= thumbStart && pointerOffset <= thumbStart + metrics.thumbHeight;
    const thumbTrackRange = metrics.trackHeight - metrics.thumbHeight;
    const scrollRange = viewport.scrollHeight - viewport.clientHeight;

    if (!isThumb) {
      const targetThumbOffset = Math.max(
        0,
        Math.min(thumbTrackRange, pointerOffset - metrics.thumbHeight / 2)
      );
      viewport.scrollTop = (targetThumbOffset / Math.max(1, thumbTrackRange)) * scrollRange;
    }

    const dragStartY = event.clientY;
    const scrollStart = viewport.scrollTop;
    track.setPointerCapture(event.pointerId);

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const scrollDelta =
        ((moveEvent.clientY - dragStartY) / Math.max(1, thumbTrackRange)) * scrollRange;
      viewport.scrollTop = scrollStart + scrollDelta;
    };
    const stopDragging = () => {
      track.removeEventListener("pointermove", handlePointerMove);
      track.removeEventListener("pointerup", stopDragging);
      track.removeEventListener("pointercancel", stopDragging);
    };

    track.addEventListener("pointermove", handlePointerMove);
    track.addEventListener("pointerup", stopDragging, { once: true });
    track.addEventListener("pointercancel", stopDragging, { once: true });
    event.preventDefault();
  };

  return (
    <div
      aria-hidden="true"
      className={`absolute right-1 top-1 z-10 w-1 touch-none cursor-pointer rounded-full bg-background-tertiary ${className}`}
      onPointerDown={handlePointerDown}
      style={{ height: metrics.trackHeight }}
    >
      <div
        className="absolute left-0 top-0 w-full rounded-full bg-border-light"
        style={{
          height: metrics.thumbHeight,
          transform: `translateY(${metrics.thumbOffset}px)`,
        }}
      />
    </div>
  );
}
