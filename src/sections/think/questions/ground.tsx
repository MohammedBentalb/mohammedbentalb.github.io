import { useEffect, useRef } from "react";

import { questions } from "@/content/think/questions";

// columns are 18.4% wide with 2% between them, so stop i sits at i * 20.4%
const stopX = [0, 204, 408, 612, 816];
const heightsFor = (picks: number[]) =>
  questions.map((q, i) => q.rest + picks[i] * q.lift);

/** A dune line through the stops: flat at every stop, a long side and a short side in between. */
function dune(heights: number[], echo = 0) {
  const y = heights.map((h) => (h * (1 - echo * 0.2) - echo * 7).toFixed(2));
  let d = `M0 ${y[0]}`;
  for (let i = 1; i < 5; i++) {
    const from = stopX[i - 1];
    const to = stopX[i];
    d += `C${from + 112} ${y[i - 1]} ${to - 78} ${y[i]} ${to} ${y[i]}`;
  }
  const end = (Number(y[4]) * 0.45 + 24 - echo * 5).toFixed(2);
  return `${d}C${stopX[4] + 80} ${y[4]} ${stopX[4] + 110} ${end} 1000 ${end}`;
}

export const first = [0, 0, 0, 0, 0];
const echoes = [1, 2, 3];

/** The curve on wide screens. A new answer raises or lowers its stop, and the line follows on a spring. */
export function Ground({ picks, last }: { picks: number[]; last: number | null }) {
  const box = useRef<HTMLDivElement>(null);
  const now = useRef<{ y: number; v: number }[] | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const goal = heightsFor(picks);
    const lines = el.querySelectorAll("path"); // the ground first, then its echoes
    const dots = el.querySelectorAll<HTMLElement>(".questions-dot");
    const state = (now.current ??= goal.map((y) => ({ y, v: 0 })));
    const paint = () => {
      const heights = state.map((s) => s.y);
      lines.forEach((line, i) => line.setAttribute("d", dune(heights, i)));
      dots.forEach(
        (dot, i) => (dot.style.translate = `0 ${heights[i].toFixed(2)}px`),
      );
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      state.forEach((s, i) => Object.assign(s, { y: goal[i], v: 0 }));
      paint();
      return;
    }
    let raf = 0;
    let before = 0;
    const frame = (t: number) => {
      const dt = before ? Math.min(0.032, (t - before) / 1000) : 0.016;
      before = t;
      let moving = false;
      state.forEach((s, i) => {
        // critically damped: it settles without bouncing
        const gap = goal[i] - s.y;
        s.v += (gap * 49 - s.v * 14) * dt;
        s.y += s.v * dt;
        if (Math.abs(gap) > 0.05 || Math.abs(s.v) > 0.5) moving = true;
        else Object.assign(s, { y: goal[i], v: 0 });
      });
      paint();
      if (moving) raf = requestAnimationFrame(frame);
    };
    if (state.some((s, i) => s.y !== goal[i]))
      raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [picks]);

  const heights = heightsFor(first);
  return (
    <div ref={box} aria-hidden="true" className="questions-ground">
      <svg viewBox="0 0 1000 120" preserveAspectRatio="none">
        <path d={dune(heights)} vectorEffect="non-scaling-stroke" />
      </svg>
      <svg
        viewBox="0 -60 1000 180"
        preserveAspectRatio="none"
        className="questions-echoes"
      >
        {echoes.map((e) => (
          <path
            key={e}
            d={dune(heights, e)}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </svg>
      {stopX.map((x, i) => (
        <span
          key={x}
          className="questions-stop"
          style={
            {
              left: `${x / 10}%`,
              "--d": `${[0.1, 0.62, 0.76, 0.9, 1.06][i]}s`,
            } as React.CSSProperties
          }
        >
          <span
            className="questions-dot"
            data-last={last === i || undefined}
            style={{ translate: `0 ${heights[i]}px` }}
          />
        </span>
      ))}
      <p className="think-hand questions-then">then I type</p>
    </div>
  );
}
