"use client";

import { useEffect, useRef, useState } from "react";

import { patterns } from "@/content/think/patterns";
import { useCalmMotion } from "@/lib/use-calm-motion";
import { SectionLine } from "@/sections/think/kit/section-line";
import { useArrive } from "@/lib/use-arrive";
import { useLoopWhileSeen } from "@/sections/think/kit/use-loop-while-seen";

import { Drawing, INKING } from "./drawing";
import { plates } from "./drawings";
import { icons } from "./icons";
import "./patterns.css";

/** The names take turns by themselves: how long each one stays, and the wait after a tap, in ms. */
const STAY = 4200;
const AFTER_TAP = 9000;

export function Patterns() {
  const root = useRef<HTMLElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const hover = useRef(0);
  const swap = useRef(0);
  const wanted = useRef(0); // the last choice made, known before the next render
  const calm = useCalmMotion();
  const [chosen, setChosen] = useState(0);
  const [shown, setShown] = useState(0);
  const [touched, setTouched] = useState(false);
  // the first drawing waits until its sheet is open; every later one starts at once
  const [moved, setMoved] = useState(false);
  useArrive(root);
  const running = useRef(false);
  const rest = useRef(STAY);
  const finishing = useRef(false); // the mouse has left: the drawing plays to its end, then the next name comes
  const holds = useRef(new Set<"name" | "sheet" | "keyboard">());
  useArrive(sheet, {
    amount: 0.3,
    onArrive: () => {
      running.current = true;
    },
  });
  useEffect(
    () => () => {
      window.clearTimeout(hover.current);
      window.clearTimeout(swap.current);
    },
    [],
  );

  const choose = (index: number) => {
    window.clearTimeout(hover.current);
    window.clearTimeout(swap.current);
    wanted.current = index;
    setChosen(index);
    setMoved(true);
    swap.current = window.setTimeout(() => setShown(index), calm ? 0 : 170);
  };
  // whoever points at a name, or reads the sheet, keeps it still; when they leave, the drawing on the sheet first plays to its end
  const hold = (by: "name" | "sheet" | "keyboard") => {
    holds.current.add(by);
    finishing.current = false;
  };
  const release = (by: "name" | "sheet" | "keyboard") => {
    if (!holds.current.delete(by) || holds.current.size) return;
    finishing.current = true;
    // normally the drawing says when it is done; this is for when it is off the screen
    rest.current = INKING + plates[patterns[wanted.current].id].seconds * 1000 + 400;
  };
  const next = () => {
    finishing.current = false;
    rest.current = STAY;
    setTouched(false);
    choose((wanted.current + 1) % patterns.length);
  };
  useLoopWhileSeen(root, (delta) => {
    if (!running.current || holds.current.size) return;
    rest.current -= delta;
    if (rest.current <= 0) next();
  });

  const press = (index: number) => {
    setTouched(true);
    choose(index);
    finishing.current = false;
    rest.current = AFTER_TAP;
    // on a phone the sheet lies under the text: bring it into view, and no further than needed
    sheet.current?.scrollIntoView({ block: "nearest", behavior: calm ? "auto" : "smooth" });
  };

  const current = patterns[shown];
  return (
    <section ref={root} id="patterns" aria-labelledby="patterns-title" className="think-section patterns">
      <SectionLine id="patterns-title" lead="Eight design patterns I reach for. Pick a name to stay on it and see the problem it solves." className="patterns-head">
        Patterns, when they help
      </SectionLine>

      <p className="patterns-text">
        {patterns.map((p, i) => (
          <span key={p.id} className="patterns-phrase" style={{ "--k": i } as React.CSSProperties}>
            {p.lead}{" "}
            <button
              type="button"
              aria-pressed={i === chosen}
              aria-controls="patterns-sheet"
              className="patterns-name"
              onClick={() => press(i)}
              onFocus={(e) => {
                if (!e.currentTarget.matches(":focus-visible")) return;
                hold("keyboard");
                choose(i);
              }}
              onBlur={() => release("keyboard")}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                hold("name");
                window.clearTimeout(hover.current);
                if (i === wanted.current) return;
                hover.current = window.setTimeout(() => choose(i), 110);
              }}
              onPointerLeave={() => {
                window.clearTimeout(hover.current);
                release("name");
              }}
            >
              <span className="patterns-window think-key" data-on={i === chosen}>
                <svg viewBox="0 0 84 48" aria-hidden="true">
                  {icons[p.id]}
                </svg>
              </span>
              <span className="patterns-word">{p.name}</span>
            </button>
            {p.tail === "." ? "." : ` ${p.tail}`}{" "}
          </span>
        ))}
      </p>

      <div
        ref={sheet}
        id="patterns-sheet"
        className="patterns-sheet think-open"
        data-leaving={chosen !== shown || undefined}
        data-first={!moved || undefined}
        onPointerEnter={(e) => e.pointerType === "mouse" && hold("sheet")}
        onPointerLeave={() => release("sheet")}
      >
        <Drawing key={current.id} plate={plates[current.id]} onEnd={() => finishing.current && shown === wanted.current && next()} />
        <div className="patterns-cards" aria-live={touched ? "polite" : "off"}>
          {patterns.map((p, i) => (
            <div key={p.id} className="patterns-card" data-on={i === shown || undefined} aria-hidden={i !== shown}>
              <p className="think-hand patterns-note">{p.note}</p>
              <h3>{p.name}</h3>
              <dl>
                <div>
                  <dt>The problem</dt> <dd>{p.problem}</dd>
                </div>
                <div>
                  <dt>What it does</dt> <dd>{p.does}</dd>
                </div>
                <div>
                  <dt>When I skip it</dt> <dd>{p.skip}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
