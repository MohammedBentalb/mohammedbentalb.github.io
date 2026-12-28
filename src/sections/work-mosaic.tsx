"use client";

import Image from "next/image";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { ArrowRight } from "@/components/brand-mark";
import Link from "@/components/transition/transition-link";
import { projects } from "@/content/projects";
import { useCalmMotion } from "@/lib/use-calm-motion";
import { cn } from "@/lib/utils";

/*
  The four projects as windows that share their borders. A layout is only a handful of split lines, in percent
  of the board, so when one window grows the others give way in the same frame and the gaps never change.
  In every layout the open window covers the place it had while closed: the one under the pointer can
  never slide away from it.

  Splits, by board (see .mosaic in globals.css for how the windows hang on them):
  wide   : right edge of the left half, bottom of the title, split of the lower pair, split of the right pair
  tablet : split of the upper row, split of the lower row, line between the rows
  phone  : the three lines between four stacked windows
*/
type Splits = [number, number, number, number];
const boards: Record<"wide" | "tablet" | "phone", Splits[]> = {
  wide: [
    [41.5, 54, 20.4, 70],
    [41.5, 54, 20.4, 29],
    [61, 45, 39, 49],
    [61, 45, 17, 49],
  ],
  tablet: [
    [64, 50, 60, 0],
    [36, 50, 60, 0],
    [50, 64, 40, 0],
    [50, 36, 40, 0],
  ],
  phone: [
    [49, 66, 83, 0],
    [17, 66, 83, 0],
    [17, 34, 83, 0],
    [17, 34, 51, 0],
  ],
};

// One sentence each, short enough to be read before the next window opens.
const briefs: Record<string, string> = {
  medix: "A clinic platform in five services that talk over RabbitMQ.",
  neurovision: "Four models read the same brain scans. Only a better one is promoted.",
  lantern: "Scores students' mental-health risk, trained by an Airflow pipeline.",
  istichara: "A booking API for lawyers, on a PHP framework built for it.",
};

// A second to move, a bit longer to read.
const TURN_MS = 2700;
// After the pointer leaves, the next turn comes a little sooner.
const RESUME_MS = 1100;
// After a tap there is no "leaving", so the open window gets time to be read.
const TAP_MS = 6000;
// Stiffness of the critically damped spring: it settles in just under a second and never overshoots.
const SPRING = 7;

function currentBoard(): keyof typeof boards {
  if (window.matchMedia("(min-width: 1024px)").matches) return "wide";
  return window.matchMedia("(min-width: 640px)").matches ? "tablet" : "phone";
}

export function WorkMosaic({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(0);
  const [stopped, setStopped] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const calm = useCalmMotion();
  const calmRef = useRef(calm);
  const moveTo = useRef<(index: number) => void>(() => {});
  const turn = useRef({ timer: 0, held: false, stopped: false, seen: false, active: 0 });

  useEffect(() => {
    calmRef.current = calm;
  }, [calm]);

  // The engine: one spring per split line, stepped together, written as CSS variables on the board.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let board = currentBoard();
    const at = [...boards[board][turn.current.active]];
    const speed = [0, 0, 0, 0];
    let goal = boards[board][turn.current.active];
    let frame = 0;
    let last = 0;

    const write = () => at.forEach((v, i) => el.style.setProperty(`--s${i}`, `${v.toFixed(3)}%`));
    const step = (now: number) => {
      // a long pause (a hidden tab, a busy page) must not turn into a jump
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      let moving = false;
      for (let i = 0; i < 4; i++) {
        const d = at[i] - goal[i];
        const c = speed[i] + SPRING * d;
        const e = Math.exp(-SPRING * dt);
        at[i] = goal[i] + (d + c * dt) * e;
        speed[i] = (speed[i] - SPRING * c * dt) * e;
        if (Math.abs(at[i] - goal[i]) > 0.01 || Math.abs(speed[i]) > 0.05) moving = true;
        else at[i] = goal[i];
      }
      write();
      frame = moving ? requestAnimationFrame(step) : 0;
    };
    const settle = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      goal.forEach((v, i) => {
        at[i] = v;
        speed[i] = 0;
      });
      write();
    };
    moveTo.current = (index) => {
      goal = boards[board][index];
      if (calmRef.current) return settle();
      // A line that was closing stops dead before it turns back, so a window never shrinks away from the pointer.
      for (let i = 0; i < 4; i++) if (speed[i] * (goal[i] - at[i]) < 0) speed[i] = 0;
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
    const onResize = () => {
      const next = currentBoard();
      if (next === board) return;
      board = next;
      goal = boards[board][turn.current.active];
      settle();
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(frame);
    };
  }, []);

  const open = (index: number) => {
    turn.current.active = index;
    setActive(index);
    moveTo.current(index);
  };
  const wait = (ms: number) => {
    const t = turn.current;
    window.clearTimeout(t.timer);
    if (calmRef.current || t.held || t.stopped || !t.seen || document.hidden) return;
    t.timer = window.setTimeout(() => {
      open((t.active + 1) % projects.length);
      wait(TURN_MS);
    }, ms);
  };
  const hold = () => {
    turn.current.held = true;
    window.clearTimeout(turn.current.timer);
  };
  const release = (ms = RESUME_MS) => {
    turn.current.held = false;
    wait(ms);
  };
  const waitRef = useRef(wait);
  useEffect(() => {
    waitRef.current = wait;
  });

  // The entrance, once: the title, then the windows, wait closed until they are well inside the screen.
  // Without scripts, with reduced motion, or when the page opens right here, everything is simply in place.
  const board = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = root.current;
    const list = board.current;
    if (!el || !list || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const title = el.querySelector<HTMLElement>(".mosaic-title");
    // on wide screens the list has no box of its own, the whole mosaic is one
    const trigger = currentBoard() === "wide" ? el : list;
    const parts = [
      { part: title, trigger: title },
      { part: list, trigger },
    ];
    const eye = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          for (const p of parts) if (p.trigger === entry.target && p.part?.dataset.enter === "wait") p.part.dataset.enter = "go";
          eye.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -28% 0px" },
    );
    for (const p of parts) {
      if (!p.part || !p.trigger || p.trigger.getBoundingClientRect().top < window.innerHeight) continue;
      p.part.dataset.enter = "wait";
      eye.observe(p.trigger);
    }
    return () => {
      eye.disconnect();
      for (const p of parts) if (p.part) delete p.part.dataset.enter;
    };
  }, []);

  // It only turns while it can be seen.
  useEffect(() => {
    const el = root.current;
    const t = turn.current;
    if (!el) return;
    const eye = new IntersectionObserver(
      ([entry]) => {
        t.seen = entry.isIntersecting;
        waitRef.current(TURN_MS);
      },
      { threshold: 0.4 },
    );
    eye.observe(el);
    const onVisibility = () => waitRef.current(TURN_MS);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      eye.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.clearTimeout(t.timer);
    };
  }, [calm]);

  const pointer = useRef("mouse");

  return (
    <div
      ref={root}
      className="mosaic"
      onPointerEnter={(e) => e.pointerType === "mouse" && hold()}
      onPointerLeave={(e) => {
        if (e.pointerType !== "mouse") return;
        // someone reading with the keyboard keeps their window
        const focused = e.currentTarget.querySelector(".mosaic-link:focus-visible")?.closest("li");
        if (!focused) return release();
        open([...(focused.parentElement?.children ?? [])].indexOf(focused));
      }}
      onPointerDown={(e) => (pointer.current = e.pointerType)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && !e.currentTarget.matches(":hover") && release()}
    >
      <div className="mosaic-title">
        {children}
        {!calm && (
          <button
            type="button"
            className="mosaic-pause"
            aria-label={stopped ? "Let the projects take turns" : "Stop the projects from taking turns"}
            onClick={() => {
              const next = !stopped;
              setStopped(next);
              turn.current.stopped = next;
              wait(RESUME_MS);
            }}
          >
            {stopped ? <Play className="size-3.5 translate-x-px" fill="currentColor" strokeWidth={0} /> : <Pause className="size-3.5" fill="currentColor" strokeWidth={0} />}
          </button>
        )}
      </div>
      <ul ref={board} className="mosaic-board">
        {projects.map((project, i) => (
          <li
            key={project.slug}
            className={cn("mosaic-window", `mosaic-${project.slug}`)}
            data-open={i === active}
            onPointerEnter={(e) => e.pointerType === "mouse" && open(i)}
            onClickCapture={(e) => {
              // On a touch screen the first tap opens the window, the second one the project.
              if (pointer.current === "mouse" || turn.current.active === i || e.detail === 0) return;
              e.preventDefault();
              e.stopPropagation();
              open(i);
              release(TAP_MS);
            }}
          >
            <Link
              href={`/work/${project.slug}`}
              aria-label={`${project.title}, ${project.tagline}. ${briefs[project.slug] ?? project.summary} Read the case study`}
              className="mosaic-link"
              onFocus={(e) => {
                if (!e.currentTarget.matches(":focus-visible")) return;
                hold();
                open(i);
              }}
            >
              <span className="mosaic-photo">
                <Image src={project.cover.src} alt={project.cover.alt} fill sizes="(min-width: 1024px) 60vw, 100vw" draggable={false} />
              </span>
              <span className="mosaic-shade" />
              <span className="mosaic-copy">
                <span className="mosaic-name">
                  <span className="block font-display uppercase leading-tight">{project.title}</span>
                  <span className="mosaic-tagline">{project.tagline}</span>
                </span>
                <span className="mosaic-more">
                  <span className="leading-snug text-white/90">{briefs[project.slug] ?? project.summary}</span>
                  <span className="mosaic-open">
                    Read the case study
                    <span className="flex size-8 items-center justify-center rounded-full bg-[#161112] text-[#f1ece4]">
                      <ArrowRight />
                    </span>
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
