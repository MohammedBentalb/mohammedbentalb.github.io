"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

import { layers, type Trip, trips } from "@/content/think/layers";
import { useCalmMotion } from "@/lib/use-calm-motion";
import { Choice } from "@/sections/think/kit/choice";
import { SectionLine } from "@/sections/think/kit/section-line";
import { useArrive } from "@/lib/use-arrive";
import { useLoopWhileSeen } from "@/sections/think/kit/use-loop-while-seen";

import { Code } from "./code";
import { ANSWER, CX, DOWN, face, H, HALF_H, HALF_W, inner, levelOf, PLATES, START, UP, W } from "./geometry";
import { fall, type Journey, type Leg, type Point, smooth, steady, still } from "./journey";
import { objects } from "./objects";
import "./layers.css";

export function Layers() {
  const root = useRef<HTMLElement>(null);
  const stack = useRef<HTMLDivElement>(null);
  const beads = useRef<(SVGGElement | null)[]>([]);
  const keys = useRef<(HTMLButtonElement | null)[]>([]);
  const run = useRef<{ legs: Leg[]; at: number; t: number } | null>(null);
  const used = useRef(false);
  const calm = useCalmMotion();

  const [chosen, setChosen] = useState(0);
  const [hover, setHover] = useState(-1);
  const [pane, setPane] = useState<"code" | "rules">("code");
  const [journey, setJourney] = useState<Journey>(null);
  const [touched, setTouched] = useState(false);

  const moving = journey !== null && !journey.done;
  // while a request travels, all the sheets line up at the same distance
  const open = moving ? -1 : chosen;
  const refused = journey?.done && journey.trip.id !== "good" ? journey.trip.stop : -1;

  const place = (between: number, x: number, y: number, back: boolean) => {
    beads.current.forEach((bead, i) => {
      if (!bead) return;
      bead.style.visibility = i === between ? "visible" : "hidden";
      if (i !== between) return;
      bead.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)})`);
      bead.toggleAttribute("data-back", back);
    });
  };

  useLoopWhileSeen(stack, (delta) => {
    const now = run.current;
    if (!now) return;
    now.t += delta;
    while (now.t >= now.legs[now.at].ms) {
      now.t -= now.legs[now.at].ms;
      now.at += 1;
      if (now.at === now.legs.length) {
        run.current = null;
        place(-1, 0, 0, false);
        return;
      }
      now.legs[now.at].tell?.();
    }
    const leg = now.legs[now.at];
    const t = leg.ease(now.t / leg.ms);
    place(leg.between, leg.from.x + (leg.to.x - leg.from.x) * t, leg.from.y + (leg.to.y - leg.from.y) * t + (leg.bow ?? 0) * Math.sin(Math.PI * t), leg.back);
  });

  const send = (trip: Trip, byVisitor = true) => {
    if (byVisitor) {
      used.current = true;
      setTouched(true);
    }
    const end = () => {
      setJourney({ trip, at: trip.stop, back: true, done: true });
      if (byVisitor) setChosen(trip.id === "good" ? ANSWER : trip.stop);
    };
    if (calm) {
      end();
      return;
    }
    const down = (i: number): Point => ({ x: DOWN, y: levelOf(i, -1) + 2 });
    const up = (i: number): Point => ({ x: UP, y: levelOf(i, -1) + 2 });
    const start: Point = { x: DOWN, y: START };
    const legs: Leg[] = [{ ms: 650, between: 0, from: start, to: start, ease: still, back: false }];
    for (let i = 0; i <= trip.stop; i++) {
      legs.push({ ms: 360, between: i, from: i ? down(i - 1) : start, to: down(i), ease: fall, back: false });
      legs.push({ ms: i === trip.stop ? 560 : 330, between: i, from: down(i), to: down(i), ease: still, back: false, tell: () => setJourney({ trip, at: i, back: false, done: false }) });
    }
    const last = trip.stop;
    legs.push({ ms: 640, between: last, from: down(last), to: up(last), bow: 15, ease: smooth, back: false });
    legs.push({ ms: 260, between: last, from: up(last), to: up(last), ease: still, back: true, tell: () => setJourney({ trip, at: last, back: true, done: false }) });
    for (let i = last; i >= 0; i--) {
      const top: Point = { x: UP, y: START + 24 };
      legs.push({ ms: i ? 165 : 420, between: i, from: up(i), to: i ? up(i - 1) : top, ease: i ? steady : (t) => 1 - (1 - t) ** 2, back: true });
      if (!i) legs.push({ ms: 420, between: 0, from: top, to: top, ease: still, back: true, tell: end });
    }
    run.current = { legs, at: 0, t: 0 };
    setJourney({ trip, at: -1, back: false, done: false });
  };

  // the first one travels by itself, so everybody sees what the drawing does
  const firstTrip = useRef(0);
  useEffect(() => () => window.clearTimeout(firstTrip.current), []);
  useArrive(root, {
    amount: 0.55,
    onArrive: () => {
      if (!used.current) firstTrip.current = window.setTimeout(() => !used.current && send(trips[0], false), 1900);
    },
  });

  const choose = (index: number) => {
    used.current = true;
    // reading a layer the last request never reached: put the drawing back as it was
    if (refused >= 0 && index > refused) setJourney(null);
    if (run.current) {
      run.current = null;
      place(-1, 0, 0, false);
      setJourney(null);
    }
    setTouched(true);
    setChosen(index);
  };

  const state = (i: number) => {
    if (!journey) return undefined;
    if (refused >= 0 && i > refused && i < PLATES) return "spared";
    if (i === ANSWER) return journey.done ? "passed" : undefined;
    if (journey.trip.id !== "good" && i === journey.trip.stop && (journey.back || journey.done)) return "refused";
    if (i === journey.at && !journey.back && !journey.done) return i === journey.trip.stop && journey.trip.id !== "good" ? "tested" : "asked";
    return i <= journey.at ? "passed" : undefined;
  };

  const key = (i: number) => (
    <button
      key={i}
      ref={(el) => {
        keys.current[i] = el;
      }}
      type="button"
      className="think-key layers-key"
      data-answer={i === ANSWER || undefined}
      data-state={state(i)}
      aria-pressed={i === chosen}
      aria-label={`${i + 1}, ${layers[i].name}: ${layers[i].question}`}
      style={{ "--k": i } as React.CSSProperties}
      onClick={() => choose(i)}
      onPointerEnter={() => setHover(i)}
      onPointerLeave={() => setHover(-1)}
    >
      <span className="layers-number">{i + 1}</span>
      <span className="layers-label">
        <span>
          {i === ANSWER && <span className="layers-short">Response</span>}
          <span className={i === ANSWER ? "layers-long" : undefined}>{layers[i].name}</span>
        </span>
        {i !== ANSWER && <small>{layers[i].question}</small>}
      </span>
      <svg viewBox="0 0 16 16" aria-hidden="true" className="layers-mark">
        <path pathLength={1} d={state(i) === "refused" ? "M3.5 3.5L12.5 12.5M12.5 3.5L3.5 12.5" : "M2.5 8.6L6.4 12.4L13.5 4"} />
      </svg>
    </button>
  );

  const answer = journey && (journey.back || journey.done) ? journey.trip.code : "201";

  return (
    <section ref={root} id="layers" aria-labelledby="layers-title" className="think-section layers">
      <SectionLine
        id="layers-title"
        lead="The code layers I usually use, on one example: book an appointment. Send a request, or press a layer."
      >
        Each layer protects the next one
      </SectionLine>

      <div className="layers-body">
        <div className="layers-send think-rise" style={{ "--d": "0.5s" } as React.CSSProperties}>
          <div className="layers-desk">
            <div className="layers-trips" role="group" aria-label="Send a request">
              {trips.map((trip) => (
                <button key={trip.id} type="button" className="think-key layers-trip" aria-pressed={journey?.trip.id === trip.id} onClick={() => send(trip)}>
                  {trip.id === "good" ? (
                    <>
                      <span className="max-sm:hidden">{trip.label}</span>
                      <span className="sm:hidden">Good one</span>
                    </>
                  ) : (
                    trip.label
                  )}
                </button>
              ))}
            </div>
            <div className="layers-result" aria-live={touched ? "polite" : "off"}>
              {journey?.done ? (
                <p key={journey.trip.id} className="layers-said">
                  <strong className="font-display" data-bad={journey.trip.id !== "good" || undefined}>
                    {journey.trip.code}
                  </strong>
                  <span>
                    <b>{journey.trip.word}.</b> {journey.trip.said}
                  </span>
                </p>
              ) : (
                <p key={journey ? journey.at : "rest"} className="layers-asks think-hand" aria-hidden={moving || undefined}>
                  {!journey ? "Send one, and see how far it gets." : journey.at < 0 ? "On its way." : journey.back ? "And back up with the answer." : layers[journey.at].question}
                </p>
              )}
            </div>
          </div>
          <div className="layers-photo">
            <Image src="/think/layers.jpg" alt="A paper scale model: plates with a doorway, a sieve, gears, drawers and a database disc float above each other, joined by one red thread" fill sizes="160px" className="object-cover" />
          </div>
        </div>

        <div ref={stack} className="layers-stack" data-moving={moving || undefined}>
          <div className="layers-keys" role="group" aria-label="The layers, in the order a request meets them">
            {layers.slice(0, PLATES).map((_, i) => (
              <div key={i} className="layers-slot" style={{ "--y": levelOf(i, open), "--i": i } as React.CSSProperties}>
                {key(i)}
              </div>
            ))}
          </div>

          <div className="layers-plan">
            <p className="layers-in">POST /appointments</p>
            <div className="layers-out">{key(ANSWER)}</div>
            <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
              <defs>
                <radialGradient id="layers-shade">
                  <stop offset="0.2" stopColor="#3b2015" stopOpacity="0.26" />
                  <stop offset="1" stopColor="#3b2015" stopOpacity="0" />
                </radialGradient>
                <clipPath id="layers-face">
                  <path d={face} />
                </clipPath>
              </defs>
              <ellipse className="layers-ground" cx={CX} cy={596} rx={235} ry={34} fill="url(#layers-shade)" />
              {layers
                .slice(0, PLATES)
                .map((layer, i) => {
                  const y = levelOf(i, open);
                  return (
                    <g key={layer.name} className="layers-level" style={{ "--y": y, "--i": i } as React.CSSProperties} data-state={state(i)} data-open={i === open || undefined} data-hover={hover === i || undefined}>
                      <g className="layers-plate" onClick={() => choose(i)} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(-1)}>
                        <g transform={`translate(${CX} 0)`}>
                          <path className="layers-lead" d={i ? `M${HALF_W - 6} 0H${HALF_W + 72}` : `M${HALF_W - 6} 0H${HALF_W + 28}Q${HALF_W + 42} 0 ${HALF_W + 42} 14V42Q${HALF_W + 42} 56 ${HALF_W + 56} 56H${HALF_W + 72}`} />
                          <path className="layers-edge" d={face} transform="translate(0 5)" />
                          <path className="layers-face" d={face} />
                          {i > 0 && (
                            <g clipPath="url(#layers-face)">
                              <ellipse className="layers-shade" cx={0} cy={-14} rx={HALF_W * 0.94} ry={HALF_H * 1.05} fill="url(#layers-shade)" />
                            </g>
                          )}
                          <path className="layers-inner" d={inner} />
                          {[DOWN, UP].map((x) => (
                            <g key={x} transform={`translate(${x - CX} 2)`}>
                              <rect className="layers-slit" x={-33} y={-2.2} width={39} height={4.4} rx={2.2} />
                              <ellipse className="layers-hole" rx={7} ry={2.4} />
                            </g>
                          ))}
                          <g transform="translate(0 13)">
                            <g className="layers-object">{objects[i]}</g>
                          </g>
                        </g>
                      </g>
                      {[DOWN, UP].map((x) => (
                        <line key={x} className="layers-thread" data-first={i === 0 || undefined} x1={x} x2={x} y1={2} y2={i ? -60 : -118} />
                      ))}
                      <path className="layers-cross" d={`M${DOWN} 2Q${CX} 32 ${UP} 2`} pathLength={1} data-on={(state(i) === "refused" || (i === PLATES - 1 && journey?.trip.id === "good" && (journey.back || journey.done))) || undefined} />
                    </g>
                  );
                })
                .flatMap((level, i) => [
                  <g
                    key={`bead-${i}`}
                    ref={(el) => {
                      beads.current[i] = el;
                    }}
                    className="layers-bead"
                    style={{ visibility: "hidden" }}
                  >
                    <circle r={7} />
                    <circle className="layers-glint" cx={-2.2} cy={-2.4} r={1.7} />
                    <g className="layers-tag">
                      <rect x={13} y={-13} width={48} height={26} rx={5} />
                      <text x={37} y={5} textAnchor="middle">
                        {answer}
                      </text>
                    </g>
                  </g>,
                  level,
                ])
                .reverse()}
            </svg>
          </div>
        </div>

        <div className="layers-sheet think-open" data-pane={pane} style={{ "--d": "0.6s", "--round": "1.5rem" } as React.CSSProperties}>
          <Choice
            label="Show the code or the rules of this layer"
            value={pane}
            options={[
              { value: "code", label: "Code" },
              { value: "rules", label: "Rules" },
            ]}
            onChange={setPane}
            className="layers-panes"
          />
          {layers.map((layer, i) => (
            <article key={layer.name} className="layers-page" data-on={i === chosen || undefined} aria-hidden={i !== chosen || undefined}>
              <header>
                <h3>{layer.name}</h3>
                <span>{layer.file}</span>
              </header>
              <p className="layers-job">{layer.job}</p>
              <Code lines={layer.code} />
              <dl className="layers-rules">
                <div>
                  <dt className="think-hand">It must never</dt>
                  <dd>{layer.never}</dd>
                </div>
                <div>
                  <dt className="think-hand">What stops here</dt>
                  <dd>{layer.stops}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
