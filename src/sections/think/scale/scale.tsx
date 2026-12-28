"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { GlowFrame, TryHint } from "@/components/interactive-hint";
import { counted, exception, stages } from "@/content/think/scale";
import { SectionLine } from "@/sections/think/kit/section-line";
import { useArrive } from "@/lib/use-arrive";

import { model, readings, START, STEPS, usersAt, whole } from "./model";
import { parts, Plan, tall, wide } from "./plan";
import { Ruler } from "./ruler";
import "./scale.css";

export function Scale() {
  const root = useRef<HTMLElement>(null);
  const slider = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLSpanElement>(null);
  const values = useRef<(HTMLElement | null)[]>([]);
  const travel = useRef({ now: START, goal: START, raf: 0, ease: 60 });
  const [stage, setStage] = useState(1);
  const [touched, setTouched] = useState(false);

  /** Writes one position everywhere. Only a new stage goes through React. */
  const paint = useCallback((t: number) => {
    const users = usersAt(t);
    const m = model(users);
    slider.current?.style.setProperty("--t", t.toFixed(5));
    if (figure.current) figure.current.textContent = whole.format(users);
    readings.forEach((r, i) => {
      const el = values.current[i];
      if (el) el.textContent = r.of(m);
    });
    root.current?.querySelectorAll<SVGElement>("[data-person]").forEach((p) => {
      p.toggleAttribute("data-here", Number(p.dataset.person) <= t);
    });
    setStage(m.stage);
  }, []);

  /** Travels from where the number is now, so a drag, a click far away and a key press all feel the same. */
  const travelTo = useCallback(
    (goal: number, ease: number) => {
      const s = travel.current;
      s.goal = goal;
      s.ease = ease;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        s.now = goal;
        paint(goal);
        return;
      }
      if (s.raf) return;
      let before = performance.now();
      const frame = (time: number) => {
        const dt = Math.max(0, Math.min(64, time - before));
        before = time;
        s.now += (s.goal - s.now) * (1 - Math.exp(-dt / s.ease));
        if (Math.abs(s.goal - s.now) < 0.0004) s.now = s.goal;
        paint(s.now);
        s.raf = s.now === s.goal ? 0 : requestAnimationFrame(frame);
      };
      s.raf = requestAnimationFrame(frame);
    },
    [paint],
  );

  useEffect(() => {
    const s = travel.current;
    return () => {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, []);

  useArrive(root, {
    onArrive: () => {
      const s = travel.current;
      if (root.current?.dataset.arrive !== "go" || s.goal !== START) return;
      s.now = 0;
      paint(0);
      travelTo(START, 420);
    },
  });

  useArrive(body);

  function read(input: HTMLInputElement, ease: number) {
    const t = Number(input.value) / STEPS;
    input.setAttribute(
      "aria-valuetext",
      `${whole.format(usersAt(t))} users a day, stage ${model(usersAt(t)).stage} of 5`,
    );
    if (!touched) setTouched(true);
    travelTo(t, ease);
  }

  const start = model(10_000);
  return (
    <section
      ref={root}
      id="scale"
      aria-labelledby="scale-title"
      className="think-section scale-section"
    >
      <SectionLine
        id="scale-title"
        lead="The same app at 100 users and at 10 million. Drag to see which part I add, and when."
      >
        Grow when it hurts, not before
      </SectionLine>

      <div
        className="scale-top think-rise"
        style={{ "--d": "0.4s" } as React.CSSProperties}
      >
        <p className="scale-number">
          <span ref={figure} className="scale-figure">
            10,000
          </span>{" "}
          <span className="scale-unit">users a day</span>
        </p>
        <dl className="scale-readings">
          {readings.map((r, i) => (
            <div key={r.label}>
              <dt>{r.label}</dt>
              <dd
                ref={(el) => {
                  values.current[i] = el;
                }}
              >
                {r.of(start)}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div
        ref={slider}
        className="scale-slider"
        style={{ "--t": START } as React.CSSProperties}
      >
        <div className="scale-hint" data-done={touched || undefined}>
          <TryHint arrow="down-right" done={touched}>drag it</TryHint>
        </div>
        <Ruler stage={stage} />
        <span aria-hidden="true" className="scale-carriage">
          <GlowFrame className="scale-thumb">
            <span>
              <svg viewBox="0 0 24 24">
                <path d="M9.5 8L5.5 12L9.5 16M14.5 8L18.5 12L14.5 16" />
              </svg>
            </span>
          </GlowFrame>
        </span>
        <input
          type="range"
          min={0}
          max={STEPS}
          defaultValue={START * STEPS}
          autoComplete="off"
          aria-label="Users a day"
          aria-valuetext="10,000 users a day, stage 1 of 5"
          data-press={200}
          onChange={(e) => read(e.currentTarget, 90)}
        />
      </div>

      <div ref={body} className="scale-body">
        <div className="scale-plan">
          <p className="sr-only">
            A drawing of the system. The parts in use now:{" "}
            {parts
              .filter((p) => p.stage <= stage && p.label)
              .map((p) => p.label)
              .join(", ")}
            .
          </p>
          <Plan
            view={wide}
            stage={stage}
            live={travel}
            className="scale-wide"
          />
          <Plan
            view={tall}
            stage={stage}
            live={travel}
            className="scale-tall"
          />
          <div className="scale-notes">
            {stages.map((s, i) => (
              <p
                key={s.note}
                className="think-hand"
                data-on={stage === i + 1 || undefined}
              >
                {s.note}
              </p>
            ))}
          </div>
        </div>
        <div
          className="scale-words think-rise"
          style={{ "--d": "0.35s" } as React.CSSProperties}
        >
          <div className="scale-stages">
            {stages.map((s, i) => (
              <div
                key={s.title}
                className="scale-stage"
                data-on={stage === i + 1 || undefined}
              >
                <p className="scale-count">
                  Stage {i + 1} of {stages.length}
                </p>
                <h3>{s.title}</h3>
                <p className="scale-add">{s.add}</p>
                <p>{s.why}</p>
                <p>
                  <b>Not yet:</b> {s.notYet}
                </p>
              </div>
            ))}
          </div>
          <p className="scale-small scale-counted">{counted}</p>
        </div>
      </div>

      <p
        className="scale-small scale-exception"
      >
        {exception}
      </p>
      <details className="scale-small scale-fold">
        <summary>How I count</summary>
        <p>{counted}</p>
        <p>{exception}</p>
      </details>
      <p className="sr-only" aria-live="polite">
        {touched
          ? `Stage ${stage}: ${stages[stage - 1].title}. ${stages[stage - 1].add}`
          : ""}
      </p>
    </section>
  );
}
