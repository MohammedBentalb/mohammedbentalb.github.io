"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { TryHint } from "@/components/interactive-hint";
import { type Part, type PartId, parts, type Spot, walks } from "@/content/think/system";
import { useCalmMotion } from "@/lib/use-calm-motion";
import { cn } from "@/lib/utils";
import { SectionLine } from "@/sections/think/kit/section-line";
import { useArrive } from "@/lib/use-arrive";

import "./system.css";

/** Where each thing is, in percent of the photo. */
const at: Record<Spot, { x: number; y: number }> = {
  api: { x: 6.7, y: 51.4 },
  cache: { x: 22.8, y: 58.1 },
  events: { x: 42.8, y: 16.0 },
  database: { x: 45.5, y: 59.8 },
  clock: { x: 52.4, y: 16.0 },
  queue: { x: 70.3, y: 59.2 },
  workers: { x: 89.3, y: 48.0 },
};
const partOf = Object.fromEntries(parts.map((p) => [p.id, p])) as Record<PartId, Part>;
const partAt = (spot: Spot): PartId => (spot === "workers" ? "queue" : spot);

const STEP_MS = 1900;
const GLIDE_MS = 950;
// The drawing over the photo uses the photo's own proportions.
const VIEW = { w: 1600, h: 588 };
const spot = (id: Spot) => ({ x: (at[id].x / 100) * VIEW.w, y: (at[id].y / 100) * VIEW.h });
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

export function System() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<Spot>("api");
  const [walk, setWalk] = useState<{ id: string; step: number } | null>(null);
  const [asked, setAsked] = useState(false);
  const calm = useCalmMotion();

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const light = useRef<SVGGElement>(null);
  const here = useRef(spot("api"));
  const raf = useRef(0);

  const stop = useCallback(() => {
    clearTimeout(timer.current);
    setWalk(null);
  }, []);

  // The warm light walks between the parts in one soft bend, always from where it is now.
  const glide = useCallback(
    (to: Spot) => {
      cancelAnimationFrame(raf.current);
      const from = { ...here.current };
      const goal = spot(to);
      const place = (x: number, y: number) => {
        here.current = { x, y };
        light.current?.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
      };
      if (calm) return place(goal.x, goal.y);
      // dips towards the table, where the cables run
      const bend = { x: (from.x + goal.x) / 2, y: Math.max(from.y, goal.y) + Math.min(170, 60 + Math.abs(goal.x - from.x) * 0.16) };
      const t0 = performance.now();
      const frame = (now: number) => {
        const t = Math.min(1, (now - t0) / GLIDE_MS);
        const s = ease(t);
        const u = 1 - s;
        place(u * u * from.x + 2 * u * s * bend.x + s * s * goal.x, u * u * from.y + 2 * u * s * bend.y + s * s * goal.y);
        if (t < 1) raf.current = requestAnimationFrame(frame);
      };
      raf.current = requestAnimationFrame(frame);
    },
    [calm],
  );

  const follow = useCallback(
    (id: string) => {
      const route = walks.find((w) => w.id === id);
      if (!route) return;
      clearTimeout(timer.current);
      const go = (step: number) => {
        if (step >= route.steps.length) return; // the finished walk stays readable until a point is chosen
        setWalk({ id, step });
        setActive(route.steps[step].at);
        glide(route.steps[step].at);
        timer.current = setTimeout(() => go(step + 1), STEP_MS + (step === 0 ? 300 : 0));
      };
      go(0);
    },
    [glide],
  );

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      cancelAnimationFrame(raf.current);
    },
    [],
  );

  // One reader goes through the system by itself, once, so nobody has to guess that it moves.
  const started = useRef(false);
  useArrive(root, {
    amount: 0.45,
    onArrive: () => {
      if (started.current || calm) return;
      started.current = true;
      timer.current = setTimeout(() => follow("read"), 1100);
    },
  });

  const choose = (id: PartId) => {
    started.current = true;
    setAsked(true);
    stop();
    setActive(id);
    glide(id);
  };
  const start = (id: string) => {
    started.current = true;
    setAsked(true);
    follow(id);
  };
  const turn = (by: number) => choose(parts[(parts.findIndex((p) => p.id === partAt(active)) + by + parts.length) % parts.length].id);

  const part = partOf[partAt(active)];
  const point = at[active];
  const route = walk && walks.find((w) => w.id === walk.id);
  const saying = route?.steps[walk!.step].say;

  return (
    <section ref={root} id="system" aria-labelledby="system-title" className="think-section system">
      <SectionLine
        id="system-title"
        lead="The backend I design most often, built as a model. Press a part to read my rules, or send a request and follow it."
      >
        Six parts behind one request
      </SectionLine>

      <div className="system-send think-rise" role="group" aria-label="Send a request" style={{ "--d": "0.5s" } as React.CSSProperties}>
        {walks.map((w) => (
          <span key={w.id} className="system-aurora" data-on={walk?.id === w.id}>
            <button type="button" className="think-key" aria-pressed={walk?.id === w.id} onClick={() => start(w.id)}>
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2.5 1.5v9l8-4.5z" />
              </svg>
              {w.label}
            </button>
          </span>
        ))}
        <TryHint done={asked} arrow="left">
          send one
        </TryHint>
      </div>

      <div className="system-window think-open" style={{ "--px": point.x, "--py": point.y } as React.CSSProperties}>
        <div className="system-photo">
          <Image
            src="/think/system.jpg"
            alt="A scale model of a backend in ivory, oxblood and brass, joined by cables: a gate with an open barrier, a glowing rack of memory, a large database of three stacked discs with a bell and a clock behind it, and a belt that carries slips to three server machines."
            fill
            sizes="(min-width: 1024px) 1360px, 260vw"
            className="object-cover"
          />
          <svg aria-hidden="true" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} className="system-light">
            {/* what a part does when it is reached */}
            <g className="system-ripples" data-on={active === "database"}>
              {[0, 1, 2].map((i) => (
                <ellipse key={i} cx="728" cy="234" rx="128" ry="25" style={{ "--n": i } as React.CSSProperties} />
              ))}
            </g>
            <g className="system-rings" data-on={active === "events"}>
              {[0, 1, 2].map((i) => (
                <circle key={i} cx="685" cy="94" r="70" style={{ "--n": i } as React.CSSProperties} />
              ))}
            </g>
            <g ref={light} transform={`translate(${spot("api").x} ${spot("api").y})`} className="system-bead" data-on={Boolean(walk)}>
              <circle r="26" />
              <circle r="9" />
            </g>
          </svg>

          {parts.map((p, i) => (
            <button
              key={p.id}
              type="button"
              className="system-pin think-rise"
              data-lean={p.id === "events" ? "left" : p.id === "clock" ? "right" : undefined}
              style={{ left: `${at[p.id].x}%`, top: `${at[p.id].y}%`, "--d": `${0.95 + i * 0.09}s` } as React.CSSProperties}
              aria-pressed={p.id === part.id}
              onClick={() => choose(p.id)}
            >
              <span className="system-tag">{p.name}</span>
            </button>
          ))}

          <div key={`${active}-${walk?.step ?? "rest"}`} aria-hidden="true" className="system-label" data-side={active === "workers" ? "left" : part.side} data-high={point.y < 40} style={{ left: `${point.x}%`, "--y": `${point.y}%` } as React.CSSProperties}>
            <strong>{active === "workers" ? "Workers" : part.name}</strong>
            <span>{saying ?? part.line}</span>
          </div>
        </div>
        {/* on phones the same words rest at the foot of the window, where they can never run off it */}
        <div key={`foot-${active}-${walk?.step ?? "rest"}`} aria-hidden="true" className="system-label system-foot">
          <strong>{active === "workers" ? "Workers" : part.name}</strong>
          <span>{saying ?? part.line}</span>
        </div>
        <div className="system-turn">
          <button type="button" className="think-key" onClick={() => turn(-1)} aria-label="Previous part">
            <Thin className="-scale-x-100" />
          </button>
          <button type="button" className="think-key" onClick={() => turn(1)} aria-label="Next part">
            <Thin />
          </button>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {asked && saying}
      </p>

      {/* Every text sits in the same cell, so the page never jumps when one replaces another. */}
      <div className="system-notes think-rise" aria-live={asked && !walk ? "polite" : "off"} style={{ "--d": "1s" } as React.CSSProperties}>
        {parts.map((p) => (
          <div key={p.id} className="system-note" data-on={!walk && p.id === part.id} inert={Boolean(walk) || p.id !== part.id}>
            <h3>
              {p.name} <span>my three rules</span>
            </h3>
            <ul>
              {p.rules.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ul>
            <p className="think-hand">
              <span className="system-avoid">The mistake I avoid</span>
              {p.mistake}
            </p>
          </div>
        ))}
        {walks.map((w) => (
          <div key={w.id} className="system-note" data-on={walk?.id === w.id} inert={walk?.id !== w.id}>
            <h3>
              {w.label} <span>{w.steps.length} steps</span>
            </h3>
            <ol className="system-steps">
              {w.steps.map((s, i) => (
                <li key={i} data-done={walk?.id === w.id && i <= walk.step} aria-current={walk?.id === w.id && i === walk.step ? "step" : undefined}>
                  {s.say}
                </li>
              ))}
            </ol>
            <p className="think-hand">
              <span className="system-avoid">What it shows</span>
              {w.lesson}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Thin({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 12" aria-hidden="true" className={cn("h-3 w-10", className)} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round">
      <path d="M1 6h37M33 1.5L38 6l-5 4.5" />
    </svg>
  );
}
