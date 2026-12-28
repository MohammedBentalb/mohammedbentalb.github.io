"use client";

import { useRef, useState } from "react";

import { questions } from "@/content/think/questions";
import { SectionLine } from "@/sections/think/kit/section-line";
import { useArrive } from "@/lib/use-arrive";

import { first, Ground } from "./ground";
import { Sentence } from "./sentence";
import "./questions.css";

export function Questions() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [picks, setPicks] = useState(first);
  const [last, setLast] = useState<number | null>(null);
  useArrive(root);
  useArrive(stage);

  function choose(q: number, a: number) {
    setPicks((now) => now.map((v, i) => (i === q ? a : v)));
    setLast(q);
  }

  return (
    <section
      ref={root}
      id="questions"
      aria-labelledby="questions-title"
      className="think-section questions-section"
    >
      <SectionLine
        id="questions-title"
        lead="My answers decide the whole design. Change one and watch the plan change."
      >
        Before I write code, I ask five questions
      </SectionLine>
      <div ref={stage} className="questions-stage">
        <Ground picks={picks} last={last} />
        <ol className="questions-list">
          {questions.map((q, i) => (
            <Question
              key={q.ask}
              index={i}
              pick={picks[i]}
              last={last === i}
              onPick={(a) => choose(i, a)}
            />
          ))}
        </ol>
        <Sentence picks={picks} last={last} />
      </div>
    </section>
  );
}

/** One question and its two answers. Each arrives by itself, because on a phone they stand far apart. */
function Question({
  index: i,
  pick,
  last,
  onPick,
}: {
  index: number;
  pick: number;
  last: boolean;
  onPick: (answer: number) => void;
}) {
  const item = useRef<HTMLLIElement>(null);
  const q = questions[i];
  useArrive(item);
  return (
    <li
      ref={item}
      className="questions-item"
      style={{ "--i": i } as React.CSSProperties}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 16 100"
        preserveAspectRatio="none"
        className="questions-trail"
      >
        <path
          d={
            i % 2
              ? "M6 0C6 22 0 28 1 52S6 82 6 100"
              : "M6 0C6 22 14 28 13 52S6 82 6 100"
          }
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        aria-hidden="true"
        className="questions-stone"
        data-last={last || undefined}
      />
      <div className="questions-ask think-rise">
        <h3 id={`questions-q${i}`}>{q.ask}</h3>
        <p>{q.why}</p>
      </div>
      <div
        role="group"
        aria-labelledby={`questions-q${i}`}
        className="questions-answers think-rise"
      >
        {q.answers.map((a, k) => (
          <button
            key={a.label}
            type="button"
            aria-pressed={pick === k}
            onClick={() => pick !== k && onPick(k)}
          >
            <span className="think-key" data-on={pick === k}>
              {a.label}
            </span>
          </button>
        ))}
      </div>
    </li>
  );
}
