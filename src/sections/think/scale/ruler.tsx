import { memo } from "react";

import { stages } from "@/content/think/scale";

import { positionOf } from "./model";

const decades = ["100", "1k", "10k", "100k", "1M", "10M"];
const pct = (t: number) => `${(t * 100).toFixed(3)}%`;

/** Engraved like a real log scale: nine marks per power of ten, and a taller one where the plan has to grow. */
export const Ruler = memo(function Ruler({ stage }: { stage: number }) {
  return (
    <div aria-hidden="true" className="scale-ruler">
      <svg width="100%" height="40">
        {decades.slice(1).map((_, d) =>
          [2, 3, 4, 5, 6, 7, 8, 9].map((n) => {
            const x = pct((d + Math.log10(n)) / 5);
            return (
              <line
                key={`${d}-${n}`}
                x1={x}
                x2={x}
                y1={21}
                y2={n === 5 ? 29 : 26}
              />
            );
          }),
        )}
        {decades.map((label, i) => (
          <line
            key={label}
            x1={pct(i / 5)}
            x2={pct(i / 5)}
            y1={21}
            y2={34}
            className="scale-decade"
          />
        ))}
      </svg>
      <span className="scale-track" />
      <span className="scale-done" />
      {decades.map((label, i) => (
        <span key={label} className="scale-tick" style={{ left: pct(i / 5) }}>
          {label}
        </span>
      ))}
      {stages.slice(1).map((s, i) => (
        <span
          key={s.mark}
          className="scale-mark"
          style={{ left: pct(positionOf(s.from)) }}
          data-past={stage >= i + 2 || undefined}
          data-now={stage === i + 2 || undefined}
        >
          <span>+ {s.mark}</span>
        </span>
      ))}
    </div>
  );
});
