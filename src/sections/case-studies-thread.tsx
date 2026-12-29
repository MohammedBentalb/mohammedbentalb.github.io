"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, m, useMotionValueEvent, useScroll, useTransform } from "motion/react";

import Link from "@/components/transition/transition-link";
import { projects } from "@/content/projects";
import { useCalmMotion } from "@/lib/use-calm-motion";

/*
  No box, no banner. A thin thread draws itself down from the project cards into the first case
  study, with one quiet line on it. When it lands, that case study opens from the point it touched. Then, while the four case studies are on screen, a small
  floating index at the bottom says which one you are in and lets you jump between them.
*/

/** How far along its scroll the thread touches the first case study. */
const LANDED = 0.97;

export function CaseStudiesThread() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useCalmMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 55%"] });
  const top = useTransform(scrollYProgress, [0, 0.45], [0, 1]);
  const bottom = useTransform(scrollYProgress, [0.55, 0.93], [0, 1]);
  const text = useTransform(scrollYProgress, [0.3, 0.55], [0, 1]);
  const dot = useTransform(scrollYProgress, [0.91, LANDED], [0, 1]);

  // The first case study waits, closed, for the thread to reach it. Without scripts, with reduced
  // motion, or when the page opens further down, it is simply in place.
  const spark = useRef<HTMLSpanElement>(null);
  const open = useRef<(() => void) | null>(null);
  useEffect(() => {
    const section = document.getElementById(projects[0].slug);
    const board = section?.querySelector<HTMLElement>("[data-board]");
    const mark = spark.current;
    if (!section || !board || !mark || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (section.getBoundingClientRect().top < window.innerHeight * 0.9) return;

    section.dataset.arrive = "wait";
    board.dataset.board = "wait";
    // the board opens on its own, once enough of it is on screen
    const eye = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        board.dataset.board = "go";
        eye.disconnect();
      },
      // the root matters: inside a frame the margins are ignored without it. Above the screen counts as seen.
      { root: document, rootMargin: "100000px 0px -22% 0px" },
    );
    open.current = () => {
      open.current = null;
      section.dataset.arrive = "go";
      mark.dataset.arrive = "go";
      eye.observe(board.parentElement ?? board);
    };
    return () => {
      open.current = null;
      eye.disconnect();
      delete section.dataset.arrive;
      delete mark.dataset.arrive;
      board.dataset.board = "";
    };
  }, []);
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    if (value >= LANDED) open.current?.();
  });

  return (
    <div
      ref={ref}
      id="case-studies"
      data-anchor
      className="flex flex-col items-center pt-6 text-center md:pt-10"
      aria-label="Case studies"
      role="group"
    >
      <m.span aria-hidden="true" style={reduce ? undefined : { scaleY: top }} className="h-20 w-px origin-top bg-ink/30 md:h-28" />
      <m.p style={reduce ? undefined : { opacity: text }} className="my-5 max-w-[34ch] px-6 text-lg leading-snug md:text-xl">
        Four of them I want to show you properly.
        <span className="mt-1 block text-base text-ink-soft">Each one runs right here on the page.</span>
      </m.p>
      <m.span aria-hidden="true" style={reduce ? undefined : { scaleY: bottom }} className="h-20 w-px origin-top bg-ink/30 md:h-28" />
      <span ref={spark} aria-hidden="true" className="thread-end">
        <m.span style={reduce ? undefined : { scale: dot }} className="block size-2 rounded-full bg-accent" />
      </span>
    </div>
  );
}

export function CaseStudiesRail() {
  const [active, setActive] = useState(-1);
  const [progress, setProgress] = useState(0);
  const reduce = useCalmMotion();

  useEffect(() => {
    const sections = projects.map((p) => document.getElementById(p.slug)).filter(Boolean) as HTMLElement[];
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      let found = -1;
      let prog = 0;
      sections.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) {
          found = i;
          prog = Math.min(1, Math.max(0, (mid - r.top) / r.height));
        }
      });
      setActive(found);
      setProgress(prog);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  const current = projects[active];

  return (
    <AnimatePresence>
      {current && (
        <m.nav
          aria-label="Case studies"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center px-4 md:bottom-6"
        >
          <div className="pointer-events-auto flex items-center gap-4 rounded-full bg-paper/85 py-2 pl-5 pr-3 max-[379px]:gap-1.5 max-[379px]:pl-4 max-[379px]:pr-2 text-ink shadow-[0_8px_30px_-12px_rgb(22_17_18/0.35)] ring-1 ring-ink/10 backdrop-blur-md">
            <p className="flex items-baseline gap-2 whitespace-nowrap text-sm">
              <span className="text-ink-soft">
                Case study {active + 1} of {projects.length}
              </span>
              <AnimatePresence mode="wait" initial={false}>
                <m.span
                  key={current.slug}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="font-medium"
                >
                  {current.title}
                </m.span>
              </AnimatePresence>
            </p>
            <ol className="flex items-center gap-1">
              {projects.map((p, i) => (
                <li key={p.slug}>
                  <Link
                    href={`#${p.slug}`}
                    aria-label={`Go to ${p.title}`}
                    aria-current={i === active ? "true" : undefined}
                    className="group flex h-8 items-center px-1"
                  >
                    <span className="relative block h-[3px] w-5 overflow-hidden rounded-full bg-ink/15 transition-colors group-hover:bg-ink/35 md:w-7">
                      <span
                        className="absolute inset-y-0 left-0 rounded-full bg-accent"
                        style={{ width: i < active ? "100%" : i === active ? `${Math.max(8, progress * 100)}%` : "0%" }}
                      />
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </m.nav>
      )}
    </AnimatePresence>
  );
}
