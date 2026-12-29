"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useInView } from "motion/react";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { GlowFrame, TryHint } from "@/components/interactive-hint";
import { useCalmMotion } from "@/lib/use-calm-motion";
import { useArrive } from "@/lib/use-arrive";
import { cn } from "@/lib/utils";

type TaskState = "idle" | "running" | "success";

// Task ids and order are the real Airflow DAG: load_data >> preprocess >> bare_train >> tune_model >> evaluate
const tasks = [
  { id: "load_data", note: "Kaggle CSV to parquet", ms: 700 },
  { id: "preprocess", note: "outliers, inverted rows, split", ms: 900 },
  { id: "bare_train", note: "3 models, 5-fold CV", ms: 1100 },
  { id: "tune_model", note: "grid search, refit on macro F1", ms: 1500 },
  { id: "evaluate", note: "held-out test set", ms: 800 },
] as const;

// Held-out test results from the project notebook.
const accuracy = 75.5;
const macroF1 = 0.755;
const classScores = [
  { label: "High risk", f1: 0.816 },
  { label: "Low risk", f1: 0.812 },
  { label: "Medium risk", f1: 0.637 },
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Dag({ running, setRunning }: { running: boolean; setRunning: (value: boolean) => void }) {
  const [states, setStates] = useState<TaskState[]>(() =>
    tasks.map(() => "idle"),
  );
  const [started, setStarted] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  useArrive(root);
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);

  async function trigger() {
    setStarted(true);
    setRunning(true);
    setStates(tasks.map(() => "idle"));
    for (let i = 0; i < tasks.length; i++) {
      setStates((s) => s.map((v, j) => (j === i ? "running" : v)));
      await sleep(tasks[i].ms);
      if (!here.current) return;
      setStates((s) => s.map((v, j) => (j === i ? "success" : v)));
    }
    setRunning(false);
    toast("Best model chosen", {
      description: `Picked on macro F1, then tested on data it had never seen: ${accuracy}% accuracy.`,
      icon: <Check className="size-4" />,
      duration: 5000,
    });
  }

  const done = states.every((s) => s === "success");

  return (
    <div ref={root} className="piece-dag">
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <p className="font-mono text-sm text-ink-soft">
          mental_health_pipeline
        </p>
        {/* on phones the note sits above the button and points down onto it */}
        <div className="flex flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-3">
          <TryHint
            done={started}
            arrow="down-right"
            beside="sm"
            className="max-sm:mr-10"
          >
            run the pipeline
          </TryHint>
          <GlowFrame done={started} className="[--glow-radius:9999px]">
            <Button size="sm" onClick={trigger} disabled={running}>
              {running ? "Running" : done ? "Run again" : "Trigger the DAG"}
            </Button>
          </GlowFrame>
        </div>
      </div>
      <ol className="mt-5 grid gap-2 sm:grid-cols-5">
        {tasks.map((task, i) => {
          const state = states[i];
          return (
            <li
              key={task.id}
              style={{ "--i": i } as React.CSSProperties}
              className={cn(
                "relative rounded-xl border p-3 transition-colors duration-300",
                state === "idle" && "border-line",
                state === "running" && "border-accent bg-accent/10",
                state === "success" && "border-ink bg-ink text-paper",
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[0.8rem] font-semibold">
                  {task.id}
                </span>
                {state === "running" && (
                  <Loader2
                    className="size-4 animate-spin text-accent"
                    aria-label="running"
                  />
                )}
                {state === "success" && (
                  <Check className="size-4" aria-label="success" />
                )}
              </div>
              <p
                className={cn(
                  "mt-1 text-xs",
                  state === "success" ? "text-paper/70" : "text-ink-soft",
                )}
              >
                {task.note}
              </p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** The results. They drop to zero while the pipeline runs and are written again once `evaluate` is done. */
function Scores({ running }: { running: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  const calm = useCalmMotion();
  // 0 is empty, 1 is the full score; every number and bar below follows it.
  const [fill, setFill] = useState(1);
  const last = useRef(1);
  const seen = useRef(false);

  useEffect(() => {
    // Until they are first seen the scores wait at zero, so they are written as the visitor arrives.
    if (inView || calm) seen.current = true;
    const target = running || !seen.current ? 0 : 1;
    if (last.current === target) return;
    const run = animate(last.current, target, {
      duration: calm || !seen.current ? 0 : running ? 0.45 : 1.3,
      ease: [0.2, 0.7, 0.2, 1],
      onUpdate: (v) => {
        last.current = v;
        setFill(v);
      },
    });
    return () => run.stop();
  }, [running, inView, calm]);

  return (
    <div
      ref={ref}
      className="grid gap-10 md:grid-cols-[auto_1fr] md:gap-16 [&>*]:min-w-0"
    >
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        <div>
          <dt className="text-sm text-ink-soft">Test accuracy</dt>
          <dd className="font-display text-5xl tabular-nums leading-none md:text-6xl">
            {(accuracy * fill).toFixed(1)}%
          </dd>
        </div>
        <div>
          <dt className="text-sm text-ink-soft">Macro F1</dt>
          <dd className="font-display text-5xl tabular-nums leading-none md:text-6xl">
            {(macroF1 * fill).toFixed(3)}
          </dd>
        </div>
      </dl>
      <div>
        <p className="text-sm text-ink-soft">F1 per class, held-out data</p>
        <ul className="mt-3 space-y-3">
          {classScores.map((c) => (
            <li
              key={c.label}
              className="grid grid-cols-[7.5rem_1fr_3rem] items-center gap-3 text-sm"
            >
              <span>{c.label}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-paper-2">
                <span
                  className={cn("block h-full rounded-full", c.f1 < 0.7 ? "bg-saffron" : "bg-accent")}
                  style={{ width: `${c.f1 * fill * 100}%` }}
                />
              </span>
              <span className="text-right tabular-nums">{(c.f1 * fill).toFixed(2)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-4 max-w-[52ch] text-sm text-ink-soft">
          Medium risk is the hardest class: it borders both of the others.
          Reporting it is more useful than hiding it in the average.
        </p>
      </div>
    </div>
  );
}

export function LanternPipeline() {
  const [running, setRunning] = useState(false);
  return (
    <div className="space-y-16">
      <Dag running={running} setRunning={setRunning} />
      <Scores running={running} />
    </div>
  );
}
