"use client";

import { useEffect, useRef, useState } from "react";
import {
  animate,
  m,
  useInView,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useCalmMotion } from "@/lib/use-calm-motion";

/*
  A short introduction read at the speed you scroll: the section stays pinned while the
  sentence fills in word by word. Behind it, the hero's island turns into its own contour map,
  opening from the summit as the sentence moves along.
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

function Backdrop({ progress }: { progress?: MotionValue<number> }) {
  const still = useTransform(() => 0.6);
  const p = progress ?? still;
  const glow = useTransform(p, [0, 0.5, 1], [0.5, 1, 0.8]);
  // The map opens from the summit outwards while the sentence fills in.
  const reveal = useTransform(p, (v) => `circle(${progress ? 12 + v * 100 : 150}% at 78% 46%)`);
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div className="about-glow absolute inset-0">
        <m.div
          style={{ opacity: glow }}
          className="absolute right-[-22%] top-1/2 aspect-square w-[70vmax] -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--accent)_22%,transparent),transparent)]"
        />
      </div>
      <div className="about-map absolute inset-0">
        <m.div style={{ clipPath: reveal }} className="absolute inset-0">
          <div className="map" />
        </m.div>
      </div>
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
  const reduce = useCalmMotion();
  const factsInView = useInView(factsRef, { once: true, amount: 0.6 });
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.35", "end end"],
  });
  // The words start while the section is still arriving, so the pinned part can stay short.
  // They are done at 86%; the rest is a short pause.
  const fill = useTransform(scrollYProgress, [0, 0.86], [0, 1]);

  const step = 1 / sentence.length;

  return (
    <section
      ref={ref}
      id="about"
      data-anchor-top
      aria-labelledby="intro-title"
      className={reduce ? "" : "h-[150svh] lg:h-[185svh]"}
    >
      <div
        className={
          reduce
            ? "relative isolate overflow-hidden px-5 py-24 md:px-10"
            : "sticky top-0 isolate flex h-svh flex-col justify-center overflow-hidden px-5 md:px-10 [@media(max-height:700px)]:pt-16"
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
              Based in Marrakech, Morocco
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
