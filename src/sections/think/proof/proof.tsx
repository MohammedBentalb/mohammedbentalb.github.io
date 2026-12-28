"use client";

import { useRef, useState } from "react";

import { SectionLine } from "@/sections/think/kit/section-line";
import { useArrive } from "@/lib/use-arrive";

import { checks, code, LETTER, LINE, marks, type NoteId, notes } from "./annotated-code";
import { paint } from "./paint";
import "./proof.css";

const order = (id: NoteId) => notes.findIndex((n) => n.id === id);
const nth = (i: number) => ({ "--i": i }) as React.CSSProperties;

function Mark({ id, text }: { id: NoteId; text?: string }) {
  const { letters, d } = marks[id];
  return (
    <span className={text ? "proof-mark" : "proof-mark proof-guard"} style={nth(order(id))}>
      {text && paint(text)}
      <svg viewBox={`0 0 ${letters * LETTER} ${LINE}`} preserveAspectRatio="none" aria-hidden="true">
        <path pathLength={1} d={d} />
      </svg>
    </span>
  );
}

export function Proof() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  useArrive(section);
  useArrive(stage, { amount: 0.35 });
  useArrive(list, { amount: 0.12 });

  // pointing at a note previews it; pressing it keeps it, so it works by touch as well
  const [over, setOver] = useState<NoteId | null>(null);
  const [kept, setKept] = useState<NoteId | null>(null);
  const lit = over ?? kept;

  return (
    <section ref={section} id="quality" aria-labelledby="quality-title" className="think-section">
      <SectionLine id="quality-title" lead="A function I would put in production, and why each detail is there. Press a note to find its line.">
        Code I would sign
      </SectionLine>

      <div ref={stage} className="proof-stage" data-focus={lit ?? undefined}>
        <div className="proof-sheet">
          <p className="proof-what">What it does: asks another service for the exchange rate of a currency.</p>
          <pre className="proof-code">
            <code>
              {code.map((row, i) => (
                <span key={i} className="proof-row" data-lit={(lit !== null && row.note === lit) || undefined}>
                  {notes.some((n) => n.id === i + 1) && <span aria-hidden="true" className="proof-number" data-n={order((i + 1) as NoteId) + 1} />}
                  {i === 4 && <Mark id={5} />}
                  {row.indent > 0 && <span className="proof-indent">{"  ".repeat(row.indent)}</span>}
                  {row.bits.map((bit, j) =>
                    typeof bit === "string" ? <span key={j}>{paint(bit)}</span> : "k" in bit ? <b key={j}>{bit.k}</b> : <Mark key={j} id={bit.mark} text={bit.text} />,
                  )}
                  {"\n"}
                </span>
              ))}
            </code>
          </pre>

          <ol className="proof-notes" aria-label="Notes in the margin">
            {notes.map((n, i) => (
              <li key={n.id} className="proof-note" data-side={n.side} data-lit={lit === n.id || undefined} style={{ ...nth(i), "--y": `${n.y}px` } as React.CSSProperties}>
                <button
                  type="button"
                  aria-pressed={kept === n.id}
                  onClick={() => {
                    setKept(kept === n.id ? null : n.id);
                    setOver(null);
                  }}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setOver(n.id)}
                  onPointerLeave={() => setOver(null)}
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && setOver(n.id)}
                  onBlur={() => setOver(null)}
                >
                  <span aria-hidden="true" className="proof-key think-key" data-on={kept === n.id}>
                    {i + 1}
                  </span>
                  <span className="proof-words think-hand" data-on={kept === n.id}>
                    <span className="sr-only">Line {n.id}: </span>
                    {n.text}
                  </span>
                </button>
              </li>
            ))}
          </ol>

          <div ref={list} className="proof-checks">
            <h3>Before I merge</h3>
            <ul>
              {checks.map((c, i) => (
                <li key={c.text} style={nth(i)}>
                  <svg viewBox="0 0 23 20" aria-hidden="true">
                    <path className="proof-box" pathLength={1} d={c.box} />
                    <path className="proof-tick" pathLength={1} d={c.tick} />
                  </svg>
                  {c.text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <svg className="proof-curves" viewBox="0 0 1200 500" aria-hidden="true">
          {notes.map((n, i) => (
            <path key={n.id} pathLength={1} d={n.curve} data-lit={lit === n.id || undefined} style={nth(i)} />
          ))}
        </svg>
      </div>
    </section>
  );
}
