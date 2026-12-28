"use client";

import { useEffect, useRef, useState } from "react";

import { TryHint } from "@/components/interactive-hint";
import { type Principle, principles } from "@/content/think/principles";
import { useCalmMotion } from "@/lib/use-calm-motion";
import { Choice } from "@/sections/think/kit/choice";
import { SectionLine } from "@/sections/think/kit/section-line";
import { useArrive } from "@/lib/use-arrive";

import { Code, type View } from "./code";
import "./principles.css";

export function Principles() {
  const root = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLFieldSetElement>(null);
  const timers = useRef<number[]>([]);
  const calm = useCalmMotion();

  // `chosen` is the pill, `shown` the code on the sheet: it follows once the old code has left
  const [chosen, setChosen] = useState(0);
  const [shown, setShown] = useState(0);
  const [view, setView] = useState<View>("after");
  const [still, setStill] = useState(false);
  const [touched, setTouched] = useState(false);

  const stop = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const later = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, ms));
  useEffect(() => stop, []);

  // the sheet has its own trigger: it opens on "before", and turns into "after" once it can be read
  const used = useRef(false);
  useArrive(root, {
    onArrive: () => {
      if (used.current) return;
      setStill(true);
      setView("before");
    },
  });
  useArrive(sheet, {
    amount: 0.4,
    onArrive: () => {
      if (used.current) return;
      later(950, () => {
        setStill(false);
        setView("after");
      });
    },
  });

  const turn = (next: View) => {
    used.current = true;
    stop();
    setShown(chosen);
    setTouched(true);
    setStill(false);
    setView(next);
  };

  const choose = (index: number) => {
    used.current = true;
    stop();
    setChosen(index);
    setTouched(true);
    // on phones the pills are a row that scrolls: bring the chosen one to the middle
    const list = row.current;
    const pill = list?.querySelectorAll<HTMLElement>(".principles-pill")[index];
    if (list && pill && list.scrollWidth > list.clientWidth + 1) {
      const a = list.getBoundingClientRect();
      const b = pill.getBoundingClientRect();
      list.scrollTo({ left: list.scrollLeft + b.left - a.left - (a.width - b.width) / 2, behavior: calm ? "auto" : "smooth" });
    }
    if (calm) {
      setShown(index);
      setView("after");
      return;
    }
    later(170, () => {
      setShown(index);
      setStill(true);
      setView("before");
    });
    later(1250, () => {
      setStill(false);
      setView("after");
    });
  };

  const current = principles[shown];
  const pill = (p: Principle, i: number) => (
    <button key={p.id} type="button" aria-pressed={i === chosen} onClick={() => i !== chosen && choose(i)} className="principles-pill" data-tall={p.letter ? true : undefined} style={{ "--k": i } as React.CSSProperties}>
      <span className="principles-face think-key" data-on={i === chosen}>
        {p.letter && (
          <span aria-hidden="true" className="principles-letter font-display">
            {p.letter}
          </span>
        )}
        <span className="principles-name">{p.name}</span>
      </span>
    </button>
  );

  return (
    <section ref={root} id="principles" aria-labelledby="principles-title" className="think-section principles">
      <SectionLine id="principles-title" lead="Ten principles I code by. Switch each one from before to after.">
        Rules I respect, and when they bend
      </SectionLine>

      <div className="principles-body">
        <fieldset ref={row} className="principles-pills no-scrollbar" data-lenis-prevent-horizontal>
          <legend className="sr-only">Choose a principle</legend>
          <div className="principles-solid">{principles.slice(0, 5).map(pill)}</div>
          <div className="principles-rest">{principles.slice(5).map((p, i) => pill(p, i + 5))}</div>
        </fieldset>

        <div ref={sheet} className="principles-sheet think-open" data-leaving={chosen !== shown || undefined}>
          <div className="principles-bar">
            <Choice
              label="Show the code before or after the rule"
              value={view}
              options={[
                { value: "before", label: "Before" },
                { value: "after", label: "After" },
              ]}
              onChange={turn}
            />
            <TryHint arrow="left" className="principles-hint">switch it</TryHint>
            <span className="principles-language">{current.language}</span>
          </div>

          <div
            className="principles-stage"
            onClick={() => {
              if (!window.getSelection()?.toString()) turn(view === "after" ? "before" : "after");
            }}
          >
            <Code key={current.id} principle={current} view={view} still={still} />
            <pre className="sr-only" tabIndex={-1}>
              {(view === "after" ? current.after : current.before).join("\n")}
            </pre>
          </div>

          <div className="principles-words" aria-live={touched ? "polite" : "off"}>
            {principles.map((p, i) => (
              <div key={p.id} className="principles-say" data-on={i === shown || undefined} aria-hidden={i !== shown}>
                <p className="principles-rule">{p.rule}</p>
                <div className="principles-bend">
                  <h3 className="think-hand">When I bend it</h3>
                  <p>{p.bend}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
