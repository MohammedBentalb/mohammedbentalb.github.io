"use client";

import { type RefObject, useEffect, useRef } from "react";

/** Runs `loop` on every frame, only while the element is on screen and the tab is visible. Never runs with reduced motion. */
export function useLoopWhileSeen(ref: RefObject<Element | null>, loop: (deltaMs: number, now: number) => void) {
  const fn = useRef(loop);
  useEffect(() => {
    fn.current = loop;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      fn.current(last ? Math.min(64, now - last) : 16, now);
      last = now;
      raf = requestAnimationFrame(frame);
    };
    const eye = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      last = 0;
      if (entry.isIntersecting) raf = requestAnimationFrame(frame);
    });
    eye.observe(el);
    return () => {
      eye.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [ref]);
}
