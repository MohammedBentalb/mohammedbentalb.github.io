"use client";

import { useRef } from "react";

import { useArrive } from "@/lib/use-arrive";

/*
  The problem of each project as a small drawing on a sheet of paper. It draws itself once, when it is
  scrolled to; without scripts, or with reduced motion, the finished drawing is what stands in the page.
*/
export function Scene({ slug }: { slug: string }) {
  const sheet = useRef<HTMLDivElement>(null);
  useArrive(sheet, { amount: 0.3 });
  const scene = scenes[slug];
  if (!scene) return null;
  return (
    <div ref={sheet} className="scene" role="img" aria-label={scene.label}>
      <scene.Drawing />
    </div>
  );
}

/** When a line of the drawing starts, in seconds after the sheet is laid down. */
const at = (seconds: number) => ({ "--d": `${seconds}s` }) as React.CSSProperties;

/* Medix: the same day, seen by three kinds of data */
const rhythms = [
  { name: "Accounts", note: "change rarely", marks: [70, 402] },
  { name: "Appointments", note: "change all day", marks: Array.from({ length: 34 }, (_, i) => 8 + i * 13.6 + ((i * 7) % 5)) },
  { name: "Medical records", note: "must never be lost", marks: [] },
];
function Medix() {
  return (
    <svg viewBox="0 0 520 400" aria-hidden="true">
      {rhythms.map((row, i) => (
        <g key={row.name} transform={`translate(24 ${38 + i * 118})`}>
          <text className="scene-name" y="14">
            {row.name}
          </text>
          <text className="scene-hand scene-late" x="472" y="16" textAnchor="end" style={at(0.9 + i * 0.35)}>
            {row.note}
          </text>
          <path className="scene-line" pathLength={1} d="M0 62H472" style={at(0.15 + i * 0.2)} />
          {row.marks.map((x, k) => (
            <path key={x} className="scene-tick" d={`M${x} ${49 - ((k * 5) % 7)}V62`} style={at(0.45 + i * 0.2 + (x / 472) * 0.7)} />
          ))}
          {i === 2 && <path className="scene-pen scene-strong" pathLength={1} d="M0 62H472" style={at(0.75)} />}
        </g>
      ))}
    </svg>
  );
}

/* NeuroVision: two mistakes that do not weigh the same */
function NeuroVision() {
  return (
    <svg viewBox="0 0 520 400" aria-hidden="true">
      <path className="scene-line" pathLength={1} d="M260 84V352M204 352H316" />
      <g transform="translate(260 84)">
        <g className="scene-beam">
          <path className="scene-ink" d="M-164 0H164" />
          {[-164, 164].map((x) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <g className="scene-pan">
                <path className="scene-line" pathLength={1} d="M0 0L-52 128M0 0L52 128" />
                <path className="scene-ink" d="M-60 128H60C50 146 -50 146 -60 128Z" />
                {x < 0 ? <circle className="scene-heavy" cx="0" cy="94" r="33" /> : <circle className="scene-light" cx="0" cy="113" r="14" />}
              </g>
            </g>
          ))}
        </g>
        <circle className="scene-heavy" r="6" />
      </g>
      <text className="scene-name" x="98" y="300" textAnchor="middle">
        Missed tumour
      </text>
      <text className="scene-name" x="422" y="243" textAnchor="middle">
        False alarm
      </text>
      <text className="scene-hand scene-late" x="98" y="330" textAnchor="middle" style={at(1.3)}>
        costs far more
      </text>
    </svg>
  );
}

/* Lantern: a few survey rows, corrected by hand the way the pipeline corrects them */
const survey = [
  { social: "2.5", screen: "6.0" },
  { social: "3.0", screen: "7.5", fix: "swap", note: "swapped, put back" },
  { social: "1.0", screen: "4.5" },
  { social: "2.0", screen: "58.0", fix: "strike", note: "too far out, removed" },
  { social: "4.0", screen: "5.5" },
];
function Lantern() {
  return (
    <div className="scene-table" aria-hidden="true">
      <p>
        <span>Social media</span>
        <span>Screen time</span>
      </p>
      {survey.map((row) => (
        <p key={row.social} data-fix={row.fix}>
          <span>{row.social}</span>
          <span>{row.screen}</span>
          {row.fix === "swap" && (
            <svg viewBox="0 0 120 40">
              <path className="scene-pen" pathLength={1} d="M22 8C44 -3 78 -2 100 8M91 0L101 8.5L89 13" style={at(0.9)} />
              <path className="scene-pen" pathLength={1} d="M98 32C76 43 42 42 20 33M30 41L19 32.5L32 28" style={at(1.15)} />
            </svg>
          )}
          {row.fix === "strike" && (
            <svg viewBox="0 0 300 20" preserveAspectRatio="none">
              <path className="scene-pen" pathLength={1} d="M2 12C70 6 190 14 298 7" style={at(1.7)} />
            </svg>
          )}
          {row.note && (
            <em className="scene-late" style={at(row.fix === "swap" ? 1.5 : 2.05)}>
              {row.note}
            </em>
          )}
        </p>
      ))}
      <small>Hours a day. Invented rows, real kinds of mistakes.</small>
    </div>
  );
}

/* Istichara: the rule in the brief, and what I noted under it */
const pieces = ["a router", "a container", "middleware", "a serializer"];
function Istichara() {
  return (
    <div className="scene-brief" aria-hidden="true">
      <p>A booking and case-tracking API for lawyers and bailiffs, in PHP.</p>
      <p className="scene-rule">
        <span>
          No frameworks.
          <svg viewBox="0 0 240 70" preserveAspectRatio="none">
            <path className="scene-pen" pathLength={1} d="M208 13C150 1 58 2 22 19C-6 33 12 58 78 65C150 72 226 60 233 37C238 18 188 6 132 6" style={at(0.5)} />
          </svg>
        </span>
      </p>
      <p className="scene-late scene-note" style={at(1.05)}>
        so I need my own:
      </p>
      <ul>
        {pieces.map((piece, i) => (
          <li key={piece} className="scene-late" style={at(1.35 + i * 0.28)}>
            <svg viewBox="0 0 24 24">
              <path className="scene-pen" pathLength={1} d="M4 13.5C6.5 15 8.2 17.5 9.5 20C12 13 16 7 21 3.5" style={at(1.55 + i * 0.28)} />
            </svg>
            {piece}
          </li>
        ))}
      </ul>
    </div>
  );
}

const scenes: Record<string, { label: string; Drawing: () => React.ReactNode }> = {
  medix: { label: "Three timelines of one day: accounts change rarely, appointments change all day, medical records must never be lost.", Drawing: Medix },
  neurovision: { label: "A balance: a missed tumour weighs far more than a false alarm.", Drawing: NeuroVision },
  lantern: { label: "A few survey rows: two swapped values are put back, and one impossible value is removed.", Drawing: Lantern },
  istichara: { label: 'The brief with the rule "No frameworks" circled, and my list under it: a router, a container, middleware, a serializer.', Drawing: Istichara },
};
