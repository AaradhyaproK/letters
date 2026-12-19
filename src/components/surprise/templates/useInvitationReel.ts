"use client";

import { useEffect, useState, type RefObject } from "react";

// Only the demo opts into this sequence. Normal invitations never take over scrolling.
export function useInvitationReel(
  root: RefObject<HTMLDivElement>,
  open: boolean,
  openDoors: (open: boolean) => void,
  reducedMotion: boolean
) {
  const [playing, setPlaying] = useState(false);
  const [take, setTake] = useState(0);
  const play = () => {
    if (reducedMotion) return;
    setTake((value) => value + 1);
    setPlaying(true);
  };

  useEffect(() => {
    const page = root.current;
    if (!playing || !page) return;
    const stop = () => setPlaying(false);
    if (reducedMotion) {
      stop();
      return;
    }

    // Use the actual content heights so the same tour works in portrait and landscape.
    let stops: HTMLElement[];
    let frame = 0;
    let timer = 0;
    const visit = (i: number) => {
      if (i === 0) stops = Array.from(page.querySelectorAll<HTMLElement>("[data-reel-stop]"));
      const stopAt = stops[i];
      if (!stopAt) {
        stop();
        return;
      }

      const box = stopAt.getBoundingClientRect();
      const from = window.scrollY;
      const height = window.innerHeight;
      const end = document.documentElement.scrollHeight - height;
      const center = from + box.top + (box.height - height) / 2;
      const target = i === stops.length - 1 ? end : Math.max(from, Math.min(end, center));
      const distance = target - from;
      const duration = Number(stopAt.dataset.ceremonyStep) > 0
        ? 750
        : Math.min(2600, 950 + (780 * distance) / height);
      const start = performance.now();
      const move = (now: number) => {
        const progress = Math.min(1, Math.max(0, now - start) / duration);
        const eased = (1 - Math.cos(Math.PI * progress)) / 2;
        window.scrollTo({ top: from + distance * eased, behavior: "instant" });
        if (progress < 1) {
          frame = requestAnimationFrame(move);
        } else {
          timer = window.setTimeout(() => visit(i + 1), Number(stopAt.dataset.reelStop));
        }
      };
      frame = requestAnimationFrame(move);
    };

    timer = open
      ? window.setTimeout(() => visit(0), 3850)
      : window.setTimeout(() => openDoors(true), 2550);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchmove", stop, { passive: true });
    window.addEventListener("keydown", stop);
    document.addEventListener("visibilitychange", stop);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", stop);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [playing, open, openDoors, root, reducedMotion]);

  return { playing, play, take, stop: () => setPlaying(false) };
}
