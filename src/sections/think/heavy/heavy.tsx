"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import { TryHint } from "@/components/interactive-hint";
import { useCalmMotion } from "@/lib/use-calm-motion";
import { Choice } from "@/sections/think/kit/choice";
import { SectionLine } from "@/sections/think/kit/section-line";
import { useArrive } from "@/lib/use-arrive";
import { useLoopWhileSeen } from "@/sections/think/kit/use-loop-while-seen";

import { JOBS, simulate, SLOTS, WORK } from "./simulate";
import "./heavy.css";

/*
  Slow work goes to background workers. Two dials show one report: what the person feels, and what the
  work takes. Under them the queue is a cord: twelve paper slips slide along it into the rack of machines.
*/
type Mode = "request" | "background";
const FAST = 10; // the cord shows time ten times faster
const DIAL_FAST = 2.5; // the dials: 8 seconds in 3.2

/* the cord, in percent of its box: u runs from the machines (0) to the hook on the right (100) */
const HOOK = 9;
const sagFor = (slips: number) => 24 + slips * 2.1;
const cordY = (u: number, sag: number) => HOOK + 4 * sag * (u / 100) * (1 - u / 100);
const cordPath = (sag: number) => `M0 ${HOOK}Q50 ${(HOOK + 2 * sag).toFixed(2)} 100 ${HOOK}`;
const place = (i: number) => 11 + i * 7.3;
const tilt = (i: number) => (((i * 5) % 9) - 4) * 0.9;

const dialNotes: Record<Mode, [string, string]> = {
  request: ["a spinner, maybe a timeout", "if it fails, start again"],
  background: ["your report is being prepared", "if it fails, it tries again"],
};

function Dial({ hand }: { hand: "a" | "b" }) {
  return (
    <svg viewBox="0 0 160 160" className="heavy-dial" data-hand={hand} aria-hidden="true">
      <circle cx={80} cy={80} r={29} pathLength={100} className="heavy-fill" />
      {Array.from({ length: 50 }, (_, i) => (
        <path key={i} d={i % 5 ? "M80 11v5" : "M80 11v10"} transform={`rotate(${i * 7.2} 80 80)`} className="heavy-tick" data-main={i % 5 === 0 || undefined} />
      ))}
      <circle cx={80} cy={80} r={76} pathLength={1} className="heavy-ring" />
      <path d="M80 92V25" className="heavy-hand" />
      <circle cx={80} cy={80} r={4} className="heavy-pin" />
    </svg>
  );
}

/** A slip of paper with a folded corner, held on the cord by a wooden peg. */
function Slip({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 38 54" aria-hidden="true">
      <path d="M3 10H35V43L27 51H3Z" className="heavy-paper" />
      <path d="M35 43H27V51" className="heavy-fold" />
      <path d="M9 37H25M9 42.5H20" className="heavy-lines" />
      <path d="M16.6 1.5H21.4L20.8 17H17.2Z" className="heavy-peg" />
      <text x={19} y={30} textAnchor="middle">
        {n}
      </text>
    </svg>
  );
}

function Lamp() {
  return (
    <svg viewBox="0 0 28 44" aria-hidden="true">
      <path d="M8 25L1 43H27L20 25Z" className="heavy-beam" />
      <path d="M14 0V11" className="heavy-wire" />
      <path d="M11.5 11H16.5L17 15C21 17 24 20.5 25 25H3C4 20.5 7 17 11 15Z" className="heavy-shade" />
    </svg>
  );
}

export function Heavy() {
  const root = useRef<HTMLElement>(null);
  const middle = useRef<HTMLSpanElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const work = useRef<HTMLDivElement>(null);
  const low = useRef<HTMLDivElement>(null);
  const cord = useRef<SVGPathElement>(null);
  const slips = useRef<(HTMLSpanElement | null)[]>([]);
  const glow = useRef<HTMLSpanElement>(null);
  const dials = useRef<HTMLDivElement>(null);
  const felt = useRef<HTMLSpanElement>(null);
  const took = useRef<HTMLSpanElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const calm = useCalmMotion();

  const [mode, setMode] = useState<Mode>("background");
  const [workers, setWorkers] = useState(4);
  const [used, setUsed] = useState(false);

  const jobs = simulate(JOBS, workers);
  const last = jobs[JOBS - 1].finish;
  const average = jobs.reduce((sum, job) => sum + job.finish, 0) / JOBS;
  const working = Math.min(workers, SLOTS);

  // one report on the dials: `wait` is the short rest at zero before it plays
  const one = useRef({ a: 0.1, b: 8, t: 8, playing: false, wait: 0 });
  // twelve reports on the cord
  const many = useRef({
    phase: "rest" as "rest" | "fill" | "run",
    wait: 0,
    t: 0,
    at: Array.from({ length: JOBS }, (_, i) => place(i)),
    speed: Array.from({ length: JOBS }, () => 0),
    gone: Array.from({ length: JOBS }, () => false),
    sag: sagFor(JOBS),
    heat: 0,
    shown: 24,
  });

  const playOne = () => {
    one.current.wait = 420;
    one.current.playing = true;
    one.current.t = 0;
  };
  const playMany = (wait: number) => {
    const m = many.current;
    m.phase = "fill";
    m.wait = wait;
    m.t = 0;
    // slips already in the machines come back as new ones, from the right
    m.gone.forEach((gone, i) => {
      if (!gone) return;
      if (m.at[i] < 0) m.at[i] = 108 + i * 5;
      m.gone[i] = false;
      m.speed[i] = 0;
    });
  };

  // the section is tall, so each part waits for its own turn on the screen
  useArrive(root);
  useArrive(middle);
  useArrive(dials, {
    onArrive: () => {
      playOne();
      one.current.wait = 1100;
    },
  });
  useArrive(line, {
    onArrive: () => {
      // the slips come in along the cord from the right, then the workers start
      const m = many.current;
      m.at = m.at.map((_, i) => 104 + i * 7);
      playMany(2200);
    },
  });
  useArrive(work);
  useArrive(low);

  useLoopWhileSeen(root, (dt, now) => {
    /* the dials */
    const o = one.current;
    if (o.playing && dials.current) {
      const background = mode === "background";
      if (o.wait > 0) {
        o.wait -= dt;
        const back = Math.exp(-dt / 90);
        o.a *= back;
        o.b *= back;
        if (o.wait <= 0) o.a = o.b = 0;
      } else {
        o.t = Math.min(WORK, o.t + (dt / 1000) * DIAL_FAST);
        o.a = background ? Math.min(0.1, o.t) : o.t;
        o.b = o.t;
        if (o.t >= WORK) o.playing = false;
      }
      dials.current.style.setProperty("--a", o.a.toFixed(3));
      dials.current.style.setProperty("--b", o.b.toFixed(3));
      if (felt.current) felt.current.textContent = background && o.a >= 0.095 ? "0.1 s" : `${o.a.toFixed(o.a < WORK ? 1 : 0)} s`;
      if (took.current) took.current.textContent = `${o.b.toFixed(o.b < WORK ? 1 : 0)} s`;
    }

    /* the cord */
    const m = many.current;
    if (m.phase === "fill") {
      m.wait -= dt;
      if (m.wait <= 0) m.phase = "run";
    } else if (m.phase === "run") {
      m.t += (dt / 1000) * FAST;
      jobs.forEach((job, i) => {
        if (!m.gone[i] && m.t >= job.start) {
          m.gone[i] = true;
          m.heat = 1;
        }
      });
      if (m.t >= last + 9) {
        playMany(0);
        m.phase = "rest";
      }
    }
    const seconds = m.phase === "run" ? Math.min(last, Math.floor(m.t)) : m.phase === "fill" && m.wait < 700 ? 0 : last;
    if (seconds !== m.shown && clock.current) {
      m.shown = seconds;
      clock.current.textContent = `${seconds} s`;
    }
    const started = m.gone.filter(Boolean).length;
    m.sag += (sagFor(JOBS - started) - m.sag) * (1 - Math.exp(-dt / 260));
    const breath = m.sag + Math.sin(now / 1700) * 0.7;
    cord.current?.setAttribute("d", cordPath(breath));
    const h = dt / 1000;
    slips.current.forEach((slip, i) => {
      if (!slip) return;
      // each slip follows its place with a spring that never overshoots
      const goal = m.gone[i] ? -16 : place(i - (m.phase === "run" ? started : 0));
      const k = m.gone[i] ? 5.5 : 6.5 - i * 0.14;
      m.speed[i] += (k * k * (goal - m.at[i]) - 2 * k * m.speed[i]) * Math.min(h, 0.034);
      m.at[i] += m.speed[i] * Math.min(h, 0.034);
      const u = m.at[i];
      const lean = Math.max(-16, Math.min(16, -m.speed[i] * 0.2));
      slip.style.setProperty("--u", u.toFixed(2));
      slip.style.setProperty("--v", cordY(Math.max(-4, Math.min(100, u)), breath).toFixed(2));
      slip.style.setProperty("--r", `${(tilt(i) + lean + Math.sin(now / 1100 + i * 1.7) * 1.3).toFixed(2)}deg`);
      slip.style.opacity = u > 97 ? String(Math.max(0, 1 - (u - 97) / 4)) : "1";
    });
    m.heat *= Math.exp(-dt / 520);
    if (glow.current) glow.current.style.opacity = (0.12 + m.heat * 0.75).toFixed(3);
  });

  const change = (n: number) => {
    setWorkers(n);
    setUsed(true);
    playMany(750);
  };

  const why =
    workers < SLOTS
      ? "One more worker still cuts the average wait."
      : workers === SLOTS
        ? "In this example, the pool has 6 database connections."
        : "The pool has 6 database connections, so extra workers only wait for one.";

  return (
    <section ref={root} id="heavy" aria-labelledby="heavy-title" className="think-section heavy">
      <SectionLine id="heavy-title" lead="Slow jobs go to background workers, so the page stays free." className="heavy-head">
        Nobody is stuck for eight seconds
      </SectionLine>
      <div className="heavy-ask think-rise" style={{ "--d": "0.45s" } as React.CSSProperties}>
        <p>One report takes 8 seconds to build. Who should wait for it?</p>
        <Choice<Mode>
          label="Where the report is built"
          value={mode}
          options={[
            { value: "request", label: "In the request" },
            { value: "background", label: "In the background" },
          ]}
          onChange={(value) => {
            setMode(value);
            setUsed(true);
            playOne();
          }}
        />
      </div>

      {/* the photo is tall: it opens when its middle is on the screen */}
      <span ref={middle} aria-hidden="true" className="heavy-middle" />
      <div className="heavy-photo">
        <div className="heavy-scene">
          <Image
            src="/think/jobs.jpg"
            alt="A model of a job queue: a belt carries small slips into a brass rack of eight machines, and four of them have their lamp on."
            fill
            sizes="(min-width: 1024px) 34rem, 60vw"
            draggable={false}
          />
          <span ref={glow} aria-hidden="true" className="heavy-glow" />
        </div>
      </div>

      <div ref={dials} className="heavy-dials" data-mode={mode} style={{ "--a": calm && mode === "request" ? 8 : 0.1, "--b": 8 } as React.CSSProperties}>
        {(["a", "b"] as const).map((hand, i) => (
          <div key={hand} className="heavy-one" style={{ "--k": i } as React.CSSProperties}>
            <Dial hand={hand} />
            <div className="think-rise" style={{ "--d": `${0.4 + i * 0.12}s` } as React.CSSProperties}>
              <p className="heavy-label">{i ? "The work takes" : "The page is busy for"}</p>
              <p className="heavy-big font-display" aria-hidden="true">
                {/* with motion, the loop writes these; the key gives each reduced-motion state its own text */}
                <span key={calm ? mode : "moving"} ref={i ? took : felt}>
                  {i ? "8 s" : calm && mode === "request" ? "8 s" : "0.1 s"}
                </span>
              </p>
              <p key={mode} className="heavy-note think-hand">
                {dialNotes[mode][i]}
              </p>
            </div>
          </div>
        ))}
        <p className="sr-only" aria-live={used ? "polite" : "off"}>
          {mode === "request" ? "In the request: the person waits 8 seconds and the web process is busy for all of them." : "In the background: the person has an answer after about 0.1 seconds, and a worker spends the 8 seconds."}
        </p>
      </div>

      <div ref={line} className="heavy-cord" aria-hidden="true">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path ref={cord} d={cordPath(sagFor(JOBS))} />
        </svg>
        <span className="heavy-hook" />
        {jobs.map((job, i) => (
          <span
            key={job.job}
            ref={(el) => {
              slips.current[i] = el;
            }}
            className="heavy-slip"
            style={{ "--u": place(i), "--v": cordY(place(i), sagFor(JOBS)).toFixed(2), "--r": `${tilt(i).toFixed(2)}deg` } as React.CSSProperties}
          >
            <Slip n={job.job} />
          </span>
        ))}
      </div>

      <div ref={work} className="heavy-work">
        <div className="heavy-crew">
          <div className="heavy-crew-top think-rise">
            <label htmlFor="heavy-workers">
              12 reports arrive together, <strong>{workers === 1 ? "1 worker" : `${workers} workers`}</strong>
            </label>
            <TryHint arrow="down-left" className="heavy-hint">
              add workers
            </TryHint>
          </div>
          <div className="heavy-lamps" aria-hidden="true">
            {jobs.map((job, i) => (
              <span key={job.job} data-state={i >= workers ? "off" : i < SLOTS ? "lit" : "idle"} style={{ "--k": i } as React.CSSProperties}>
                <Lamp />
              </span>
            ))}
          </div>
          <input
            id="heavy-workers"
            type="range"
            min={1}
            max={12}
            data-press={1}
            value={workers}
            aria-valuetext={`${workers === 1 ? "1 worker" : `${workers} workers`}, last report ready after ${last} seconds`}
            onChange={(e) => change(Number(e.target.value))}
            style={{ "--p": (workers - 1) / 11 } as React.CSSProperties}
          />
        </div>
        <div className="heavy-result think-rise" style={{ "--d": "0.4s" } as React.CSSProperties}>
          <p className="heavy-big font-display">
            <span key={calm ? last : "moving"} ref={clock} aria-hidden="true">
              {calm ? `${last} s` : "24 s"}
            </span>
            <span className="sr-only">{last} seconds</span>
          </p>
          <p className="heavy-label">until the last report is ready, {average} s on average. Shown 10 times faster.</p>
        </div>
        <p className="heavy-why think-rise" style={{ "--d": "0.5s" } as React.CSSProperties} data-full={workers > SLOTS || undefined}>
          <span key={why}>
            {working} {working === 1 ? "report" : "reports"} at a time
            {workers > SLOTS ? `, ${workers - SLOTS} ${workers - SLOTS === 1 ? "worker waits" : "workers wait"}` : ""}. {why}
          </span>
        </p>
      </div>

      <div ref={low} className="heavy-low">
        <div className="heavy-talk" role="group" aria-label="The same report as three short HTTP exchanges">
          <pre>
            <code>
              <span>POST /reports</span>
              <b>202 Accepted</b>
              <span>Location: /reports/42</span>
              <span>Retry-After: 2</span>
            </code>
          </pre>
          <pre>
            <code>
              <span>GET /reports/42</span>
              <b>200 OK</b>
              <span>{'{ "status": "running" }'}</span>
            </code>
          </pre>
          <pre>
            <code>
              <span>GET /reports/42</span>
              <b>200 OK</b>
              <span>{'{ "status": "done",'}</span>
              <span>{'  "file": "/reports/42/file" }'}</span>
            </code>
          </pre>
        </div>
        <ul className="heavy-rules">
          <li className="think-rise" style={{ "--d": "0.35s" } as React.CSSProperties}>If it can take more than a second, it goes to the queue.</li>
          <li className="think-rise" style={{ "--d": "0.43s" } as React.CSSProperties}>I answer 202 with a status URL, so the user can follow.</li>
          <li className="think-rise" style={{ "--d": "0.51s" } as React.CSSProperties}>Every job has a timeout, a retry limit and a visible state.</li>
          <li className="think-rise" style={{ "--d": "0.59s" } as React.CSSProperties}>I watch how long the oldest job waits, then I add workers, up to what the database can take.</li>
        </ul>
      </div>
    </section>
  );
}
