"use client";

import { useRef, useState } from "react";
import { m, useInView } from "motion/react";
import { Check, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { GlowFrame, TryHint } from "@/components/interactive-hint";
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
const classScores = [
  { label: "High risk", f1: 0.816 },
  { label: "Low risk", f1: 0.812 },
  { label: "Medium risk", f1: 0.637 },
];

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function Dag() {
  const [states, setStates] = useState<TaskState[]>(() =>
    tasks.map(() => "idle"),
  );
  const [running, setRunning] = useState(false);
  const [started, setStarted] = useState(false);

  async function trigger() {
    setStarted(true);
    setRunning(true);
    setStates(tasks.map(() => "idle"));
    for (let i = 0; i < tasks.length; i++) {
      setStates((s) => s.map((v, j) => (j === i ? "running" : v)));
      await sleep(tasks[i].ms);
      setStates((s) => s.map((v, j) => (j === i ? "success" : v)));
    }
    setRunning(false);
  }

  const done = states.every((s) => s === "success");

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <p className="font-mono text-sm text-ink-soft">
          mental_health_pipeline
        </p>
        <div className="flex items-end gap-3">
          <TryHint
            done={started}
            arrow="down-right"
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

function Scores() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });

  return (
    <div
      ref={ref}
      className="grid gap-10 md:grid-cols-[auto_1fr] md:gap-16 [&>*]:min-w-0"
    >
      <dl className="flex flex-wrap gap-x-10 gap-y-4">
        <div>
          <dt className="text-sm text-ink-soft">Test accuracy</dt>
          <dd className="font-display text-5xl tabular-nums leading-none md:text-6xl">
            75.5%
          </dd>
        </div>
        <div>
          <dt className="text-sm text-ink-soft">Macro F1</dt>
          <dd className="font-display text-5xl tabular-nums leading-none md:text-6xl">
            0.755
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
                <m.span
                  className={cn(
                    "block h-full rounded-full",
                    c.f1 < 0.7 ? "bg-saffron" : "bg-accent",
                  )}
                  initial={{ width: 0 }}
                  animate={{ width: inView ? `${c.f1 * 100}%` : 0 }}
                  transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
                />
              </span>
              <span className="text-right tabular-nums">{c.f1.toFixed(2)}</span>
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
  return (
    <div className="space-y-16">
      <Dag />
      <Scores />
    </div>
  );
}
