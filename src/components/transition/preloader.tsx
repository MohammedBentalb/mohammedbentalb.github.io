"use client";

import { useEffect, useRef, useState } from "react";

/*
  First-visit preloader. The inline script in layout.tsx sets html[data-preload="run"] only on the
  first page of a session (and never with reduced motion), so CSS shows this before React loads.
  The counter follows real readiness: fonts and the hero image, with a short minimum and a hard cap.
*/

const MIN_MS = 1100;
const MAX_MS = 3000;
const LIFT_MS = 900;

export function Preloader() {
  const [count, setCount] = useState(0);
  const [lifting, setLifting] = useState(false);
  const raf = useRef(0);

  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.preload !== "run") return;
    // A fresh session can still arrive here with the preloader already gone (e.g. bfcache): nothing to do.

    const start = performance.now();
    let ready = false;
    const loaded = new Promise<void>((resolve) => {
      if (document.readyState === "complete") resolve();
      else window.addEventListener("load", () => resolve(), { once: true });
    });
    Promise.all([document.fonts.ready, loaded]).then(() => (ready = true));

    // Ease towards 90% while loading, then run to 100% once everything is ready.
    const tick = (now: number) => {
      const elapsed = now - start;
      const done = (ready && elapsed > MIN_MS) || elapsed > MAX_MS;
      setCount((c) => {
        const target = done ? 100 : 90;
        return Math.min(100, c + Math.max(0.6, (target - c) * (done ? 0.18 : 0.05)));
      });
      if (!done) {
        raf.current = requestAnimationFrame(tick);
        return;
      }
      setCount(100);
      setTimeout(() => {
        setLifting(true);
        html.dataset.preload = "lift"; // lets the hero entrance start as the curtain rises
        setTimeout(() => {
          html.dataset.preload = "done";
          try {
            sessionStorage.setItem("preloaded", "1");
          } catch {}
        }, LIFT_MS);
      }, 250);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, []);

  const value = Math.round(count);
  return (
    <div aria-hidden="true" className="preloader" data-lifting={lifting}>
      <div className="flex items-start justify-between">
        <span className="font-display text-xl uppercase md:text-2xl">Bentalb</span>
        <span className="text-sm opacity-75">Full-stack &amp; AI developer</span>
      </div>
      <div>
        <span className="block font-display text-[26vw] leading-[0.8] tabular-nums md:text-[16vw]">
          {value}
          <span className="text-[0.35em] align-top">%</span>
        </span>
        <span className="mt-6 block h-px w-full bg-current/20">
          <span className="block h-full bg-current transition-[width] duration-150" style={{ width: `${value}%` }} />
        </span>
      </div>
    </div>
  );
}
