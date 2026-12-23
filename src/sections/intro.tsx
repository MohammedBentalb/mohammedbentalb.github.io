"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  m,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";

/*
  A short introduction read at the speed you scroll: the section stays pinned while the
  sentence fills in word by word. Behind it, faint rings spread out from a warm glow like light
  from a lantern, one ring catching the accent colour as the sentence moves along.
*/

type Token = { word: string };

const sentence: Token[] = [
  { word: "I'm" },
  { word: "Mohammed." },
  { word: "I" },
  { word: "build" },
  { word: "platforms" },
  { word: "that" },
  { word: "hold" },
  { word: "up," },
  { word: "train" },
  { word: "models" },
  { word: "that" },
  { word: "see," },
  { word: "and" },
  { word: "put" },
  { word: "them" },
  { word: "where" },
  { word: "people" },
  { word: "need" },
  { word: "them." },
];

const plainSentence = sentence.map((t) => t.word).join(" ");

const facts = [
  { value: 20, suffix: "+", label: "projects built" },
  { value: 4, suffix: "", label: "case studies here" },
  { value: 3, suffix: "", label: "languages spoken" },
];

function Word({
  text,
  progress,
  range,
}: {
  text: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return <m.span style={{ opacity }}>{text}</m.span>;
}

const RINGS = [140, 250, 360, 470, 580, 690, 800];

function Ring({
  r,
  index,
  progress,
}: {
  r: number;
  index: number;
  progress: MotionValue<number>;
}) {
  const at = index / RINGS.length;
  // Each ring brightens as the reading passes it, and one at a time takes the accent colour.
  const opacity = useTransform(
    progress,
    [at - 0.08, at, at + 0.2],
    [0.35, 1, 0.55],
  );
  const accent = useTransform(progress, [at - 0.06, at, at + 0.1], [0, 1, 0]);
  return (
    <g>
      <m.circle
        cx={1330}
        cy={480}
        r={r}
        className="stroke-ink/[0.09]"
        strokeWidth={1}
        style={{ opacity }}
      />
      <m.circle
        cx={1330}
        cy={480}
        r={r}
        className="stroke-accent"
        strokeWidth={1.5}
        style={{ opacity: accent }}
      />
    </g>
  );
}

function Backdrop({ progress }: { progress?: MotionValue<number> }) {
  const still = useTransform(() => 0.6);
  const p = progress ?? still;
  const scale = useTransform(p, [0, 1], [0.9, 1.08]);
  const glow = useTransform(p, [0, 0.5, 1], [0.5, 1, 0.8]);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <m.div
        style={{ opacity: glow }}
        className="absolute right-[-22%] top-1/2 aspect-square w-[70vmax] -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--accent)_16%,transparent),transparent)]"
      />
      <m.svg
        viewBox="0 0 1440 940"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        fill="none"
        style={{ scale, transformOrigin: "92% 51%" }}
      >
        {RINGS.map((r, i) => (
          <Ring key={r} r={r} index={i} progress={p} />
        ))}
      </m.svg>
    </div>
  );
}

function Counter({
  value,
  suffix,
  start,
}: {
  value: number;
  suffix: string;
  start: boolean;
}) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!start) return;
    const controls = animate(0, value, {
      duration: 1.2,
      ease: [0.2, 0, 0.2, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    return () => controls.stop();
  }, [start, value]);
  return (
    <span className="tabular-nums">
      {shown}
      {suffix}
    </span>
  );
}

export function Intro() {
  const ref = useRef<HTMLElement>(null);
  const factsRef = useRef<HTMLDListElement>(null);
  const reduce = useReducedMotion();
  const factsInView = useInView(factsRef, { once: true, amount: 0.6 });
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });
  // The sentence fills during the first 80% of the pinned scroll; the rest is a short pause.
  const fill = useTransform(scrollYProgress, [0, 0.8], [0, 1]);

  const step = 1 / sentence.length;

  return (
    <section
      ref={ref}
      id="about"
      data-anchor-top
      aria-labelledby="intro-title"
      className={reduce ? "" : "h-[260svh]"}
    >
      <div
        className={
          reduce
            ? "relative isolate overflow-hidden px-5 py-24 md:px-10"
            : "sticky top-0 isolate flex h-svh flex-col justify-center overflow-hidden px-5 md:px-10"
        }
      >
        <Backdrop progress={reduce ? undefined : fill} />
        <div className="mx-auto w-full max-w-[1440px]">
          <h2 id="intro-title" className="sr-only">
            About me
          </h2>
          <p className="hero-headline max-w-[21ch] text-[clamp(2.6rem,7.2vw,7.6rem)] leading-[1.02]">
            <span className="sr-only">{plainSentence}</span>
            {sentence.map((token, i) => {
              const range: [number, number] = [i * step, (i + 1) * step];
              return (
                <span key={i} aria-hidden="true">
                  {reduce ? (
                    token.word
                  ) : (
                    <Word text={token.word} progress={fill} range={range} />
                  )}{" "}
                </span>
              );
            })}
          </p>

          <div className="mt-12 flex flex-wrap items-baseline gap-x-10 gap-y-4 border-t border-line pt-6 md:mt-16">
            <dl
              ref={factsRef}
              className="flex flex-wrap items-baseline gap-x-10 gap-y-4"
            >
              {facts.map((fact) => (
                <div key={fact.label} className="flex items-baseline gap-2">
                  <dt className="sr-only">{fact.label}</dt>
                  <dd className="font-display text-3xl md:text-4xl">
                    <Counter
                      value={fact.value}
                      suffix={fact.suffix}
                      start={factsInView || !!reduce}
                    />
                  </dd>
                  <span aria-hidden="true" className="text-sm text-ink-soft">
                    {fact.label}
                  </span>
                </div>
              ))}
            </dl>
            <p className="text-sm text-ink-soft md:ml-auto">
              Based in Youssoufia, Morocco
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
