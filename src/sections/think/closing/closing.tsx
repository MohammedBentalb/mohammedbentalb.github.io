"use client";

import { useRef } from "react";

import { ArrowRight } from "@/components/brand-mark";
import Link from "@/components/transition/transition-link";
import { trades } from "@/content/think/closing";
import { SectionLine } from "@/sections/think/kit/section-line";
import { useArrive } from "@/lib/use-arrive";

import "./closing.css";

function Wave({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 64 16" aria-hidden="true" className="closing-wave">
      <path pathLength={1} d={d} />
    </svg>
  );
}

/** A fine-line balance: the dot is what I choose, the weights are the price. It tips, then settles level. */
function Balance() {
  return (
    <svg viewBox="0 0 320 290" aria-hidden="true" className="closing-balance">
      <path pathLength={1} className="closing-stand" d="M160 44V268M108 268H212M122 268C124 256 142 254 160 254S196 256 198 268" />
      <g className="closing-beam">
        <path pathLength={1} d="M44 58C82 46 122 44 160 44S238 46 276 58" />
        <g className="closing-pan" style={{ "--x": "44px" } as React.CSSProperties}>
          <path pathLength={1} d="M44 58L8 172M44 58L80 172M0 172H88C84 194 66 204 44 204S4 194 0 172Z" />
          <circle className="closing-dot" cx="44" cy="155" r="16" />
        </g>
        <g className="closing-pan" style={{ "--x": "276px" } as React.CSSProperties}>
          <path pathLength={1} d="M276 58L240 172M276 58L312 172M232 172H320C316 194 298 204 276 204S236 194 232 172Z" />
          <path pathLength={1} className="closing-weights" d="M252 171V150H278V171M282 171V157H300V171M260 150V142H270V150M288 157V151H294V157" />
        </g>
      </g>
      <circle className="closing-pivot" cx="160" cy="44" r="5" />
    </svg>
  );
}

export function Closing() {
  const section = useRef<HTMLElement>(null);
  const scale = useRef<HTMLDivElement>(null);
  useArrive(section);
  useArrive(scale);

  return (
    <section ref={section} id="tradeoffs" aria-labelledby="tradeoffs-title" className="think-section closing">
      <SectionLine id="tradeoffs-title" lead="Every choice above costs something. These are the five prices I accept most often.">
        Everything has a price
      </SectionLine>

      <div className="closing-body">
        <div>
          <p aria-hidden="true" className="closing-pair closing-head think-hand think-rise" style={{ "--d": "0.42s" } as React.CSSProperties}>
            <span>I choose</span>
            <span className="closing-gap" />
            <span>and I pay with</span>
          </p>
          <ul>
            {trades.map((t, i) => (
              <li key={t.take} className="closing-pair think-rise" style={{ "--i": i, "--d": `${0.5 + i * 0.09}s` } as React.CSSProperties}>
                <span className="closing-take">
                  <span className="sr-only">I choose </span>
                  {t.take}
                </span>
                <Wave d={t.wave} />
                <span className="closing-pay">
                  <span className="sr-only">, and I pay with </span>
                  {t.pay}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div ref={scale} className="closing-balance-box">
          <Balance />
        </div>
      </div>

      <div className="closing-end think-rise" style={{ "--d": "0.95s" } as React.CSSProperties}>
        <p>There is no best design. Only the one that fits.</p>
        <Link
          href="/#contact"
          className="closing-talk think-key group inline-flex h-12 items-center gap-4 rounded-full pl-6 pr-1.5 font-medium"
        >
          Talk to me
          <span className="flex size-9 items-center justify-center rounded-full bg-accent text-accent-ink transition-transform duration-300 group-hover:translate-x-0.5">
            <ArrowRight />
          </span>
        </Link>
      </div>
    </section>
  );
}
