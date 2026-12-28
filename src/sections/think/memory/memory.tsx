"use client";

import { memo, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { TryHint } from "@/components/interactive-hint";
import { useCalmMotion } from "@/lib/use-calm-motion";
import { Choice } from "@/sections/think/kit/choice";
import { SectionLine } from "@/sections/think/kit/section-line";
import { useArrive } from "@/lib/use-arrive";
import { useLoopWhileSeen } from "@/sections/think/kit/use-loop-while-seen";

import "./memory.css";

/*
  A roll of printed rows runs across the whole browser. Streaming, only what is under the round
  reading glass is held. Loading everything, the roll stops and its sheets pile up on the glass.
*/
type Mode = "all" | "stream";

const CELL = 112; // px, the same as --cell
const CELLS = 38; // enough for a 3,840px screen, plus one that is leaving
const FIRST = 1_204_331;
const SHEETS = 30;
const SPEED = 60; // px per second

const group = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
const states = ["paid", "sent", "paid", "open", "paid", "refunded"];
/** The four printed lines of one row: always the same for the same id. */
const rowOf = (id: number) => [
  `#${group(id)}`,
  `2026-${String((id % 12) + 1).padStart(2, "0")}-${String((id % 27) + 1).padStart(2, "0")}`,
  `${group(18 + ((id * 37) % 940))}.${String((id * 53) % 100).padStart(2, "0")} EUR`,
  states[(id * 7) % states.length],
];
const start = Array.from({ length: CELLS }, (_, i) => rowOf(FIRST + i));

const Strip = memo(function Strip({ stripRef }: { stripRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div ref={stripRef} className="memory-strip">
      {start.map((lines, i) => (
        <div key={i} className="memory-cell">
          {lines.map((line, k) => (
            <span key={k}>{line}</span>
          ))}
        </div>
      ))}
    </div>
  );
});

const size = (mb: number) => (mb < 1000 ? `${Math.round(mb)} MB` : `${mb < 1995 ? (mb / 1000).toFixed(1) : 2} GB`);

/** The server's own words when the pile lands on it. */
const TOAST = "memory-server";
const FALL = 1900; // ms, when the counter reaches 2 GB
const colors = (background: string) => ({ "--ink": background, "--paper": "#f8f0e4" }) as React.CSSProperties;

function ServerIcon({ down }: { down: boolean }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className="server-icon" data-down={down}>
      <path d="M3 25.5H25" />
      <g>
        <path d="M8 4.5H20V25.5H8Z" />
        <path d="M11 9H17M11 13H17" />
        <path d={down ? "M11.5 18L14 20.5M14 18L11.5 20.5" : "M11.5 19.4L13 20.8L16 17.8"} />
      </g>
    </svg>
  );
}

const copy = {
  all: { rows: "held in memory: all 2,000,000 rows", note: "and the server falls over" },
  stream: { rows: "held in memory: 1,000 rows at a time", note: "a thousand rows, then let go" },
};

function Code({ mode, shown }: { mode: Mode; shown: boolean }) {
  return (
    <pre data-shown={shown} aria-hidden={!shown}>
      <code>
        <span className="memory-comment">{mode === "all" ? "// all 2,000,000 rows arrive before the first line" : "// 1,000 rows at a time, then the memory is reused"}</span>
        <span>
          {"$rows = DB::table('orders')"}
          <mark>{mode === "all" ? "->get()" : "->lazyById(1000)"};</mark>
        </span>
        <span> </span>
        <span>{"foreach ($rows as $row) {"}</span>
        <span>{"    fputcsv($out, (array) $row, escape: '');"}</span>
        <span>{"}"}</span>
      </code>
    </pre>
  );
}

export function Memory() {
  const root = useRef<HTMLElement>(null);
  const roll = useRef<HTMLDivElement>(null);
  const low = useRef<HTMLDivElement>(null);
  const under = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const number = useRef<HTMLSpanElement>(null);
  const calm = useCalmMotion();
  const [mode, setMode] = useState<Mode>("stream");
  const [used, setUsed] = useState(false);
  // x: how far the current cell has left; speed eases to 0 or back; mb is on a log scale so both ends count nicely
  const run = useRef({ x: 0, first: FIRST, speed: 1, log: 0 });

  useArrive(root);
  useArrive(roll);
  useArrive(low);

  useLoopWhileSeen(roll, (dt) => {
    const r = run.current;
    const goal = mode === "stream" ? 1 : 0;
    r.speed += (goal - r.speed) * (1 - Math.exp(-dt / 200));
    if (r.speed > 0.002) {
      r.x += (SPEED * r.speed * dt) / 1000;
      if (r.x >= CELL) {
        r.x -= CELL;
        r.first = r.first + 1 > 2_000_000 - CELLS ? 1 : r.first + 1;
        for (const strip of [under.current, glass.current]) {
          if (!strip) continue;
          for (let i = 0; i < CELLS; i++) {
            const lines = rowOf(r.first + i);
            for (let k = 0; k < 4; k++) strip.children[i].children[k].textContent = lines[k];
          }
        }
      }
      const move = `translate3d(${-r.x.toFixed(2)}px,0,0)`;
      if (under.current) under.current.style.transform = move;
      if (glass.current) glass.current.style.transform = move;
    }
    const end = mode === "all" ? Math.log(2000) : 0;
    if (r.log !== end) {
      const step = (Math.log(2000) / (mode === "all" ? 1900 : 800)) * dt;
      r.log = r.log < end ? Math.min(end, r.log + step) : Math.max(end, r.log - step);
      if (number.current) number.current.textContent = size(Math.exp(r.log));
    }
  });

  // loading everything brings the server down, and it says so; streaming brings it back
  const fall = useRef(0);
  const read = (value: Mode) => {
    setMode(value);
    setUsed(true);
    window.clearTimeout(fall.current);
    if (value === "stream") {
      if (toast.getToasts().some((t) => t.id === TOAST))
        toast("Fine. I'm back up.", {
          id: TOAST,
          icon: <ServerIcon down={false} />,
          description: "1 MB is all I needed. Was that so hard?",
          className: "server-toast",
          style: colors("#2f2426"),
          duration: 4500,
          action: null,
        });
      return;
    }
    fall.current = window.setTimeout(
      () =>
        toast("Server down!", {
          id: TOAST,
          icon: <ServerIcon down />,
          description: "2 GB for one export, really?",
          className: "server-toast server-toast-angry",
          style: colors("#8e2433"),
          duration: 12000,
          action: { label: "Stream it", onClick: (event) => {
              event.preventDefault(); // keeps the toast, so it can say it is back
              read("stream");
            } },
        }),
      calm ? 0 : FALL,
    );
  };
  useEffect(
    () => () => {
      window.clearTimeout(fall.current);
      toast.dismiss(TOAST);
    },
    [],
  );

  useEffect(() => {
    if (calm && number.current) number.current.textContent = size(mode === "all" ? 2000 : 1);
  }, [calm, mode]);

  return (
    <section ref={root} id="memory" aria-labelledby="memory-title" className="memory" data-mode={mode}>
      <div className="think-section memory-top">
        <SectionLine id="memory-title" lead="The same export, written two ways. Switch between them.">
          Two million rows, one megabyte
        </SectionLine>
        <div className="memory-ask think-rise" style={{ "--d": "0.45s" } as React.CSSProperties}>
          <p>The job: save 2,000,000 rows of about 1&nbsp;KB each to one file.</p>
          <div className="memory-switch">
            <Choice<Mode>
              label="How to read the rows"
              value={mode}
              options={[
                { value: "all", label: "Load all" },
                { value: "stream", label: "Stream" },
              ]}
              onChange={read}
            />
            <TryHint arrow="left" className="memory-hint">
              try both
            </TryHint>
          </div>
        </div>
      </div>

      <div ref={roll} className="memory-roll" aria-hidden="true">
        <div className="memory-paper think-open">
          <Strip stripRef={under} />
        </div>
        <div className="memory-glass">
          <div className="memory-zoom">
            <Strip stripRef={glass} />
          </div>
        </div>
        <span className="memory-rim" />
        <div className="memory-pile">
          {Array.from({ length: SHEETS }, (_, i) => (
            <span
              key={i}
              style={
                {
                  "--i": i,
                  "--x": `${((i * 7) % 5) * 2.4 - 5}px`,
                  "--r": `${(((i * 5) % 7) - 3) * 0.28}deg`,
                  "--from": i % 2 ? "-46vw" : "46vw",
                } as React.CSSProperties
              }
            />
          ))}
        </div>
      </div>

      <div ref={low} className="think-section memory-low">
        <div className="memory-held think-rise">
          <p aria-hidden="true">
            <span ref={number} className="memory-number font-display">
              1 MB
            </span>
            <span className="memory-count">{copy[mode].rows}</span>
          </p>
          <p className="think-hand memory-note">{copy[mode].note}</p>
          <p className="sr-only" aria-live={used ? "polite" : "off"}>
            {mode === "all" ? "Load everything: 2 GB of raw data, 2,000,000 rows in memory." : "Stream: 1 MB of raw data, 1,000 rows in memory."}
          </p>
          <p className="memory-small">Same file at the end. 2,000 times less raw data in memory when I stream. Real memory is higher in both cases, because every row also carries the cost of its object and fields.</p>
        </div>
        <div className="memory-code">
          <Code mode="all" shown={mode === "all"} />
          <Code mode="stream" shown={mode === "stream"} />
        </div>
        <ul className="memory-rules">
          <li className="think-rise" style={{ "--d": "0.4s" } as React.CSSProperties}>Memory use should depend on chunk size, never on table size.</li>
          <li className="think-rise" style={{ "--d": "0.5s" } as React.CSSProperties}>I page by last id, because a big offset gets slower each time.</li>
          <li className="think-rise" style={{ "--d": "0.6s" } as React.CSSProperties}>I stream to the file or the client, line by line.</li>
        </ul>
      </div>
    </section>
  );
}
