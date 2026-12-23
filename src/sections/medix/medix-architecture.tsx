"use client";

import { useRef, useState } from "react";
import { DragScroll } from "@/components/drag-scroll";
import { AnimatePresence, m } from "motion/react";

import { Button } from "@/components/ui/button";
import { GlowFrame, TryHint } from "@/components/interactive-hint";
import { cn } from "@/lib/utils";
import {
  BUS_X,
  BUS_BOTTOM,
  edges,
  nodes,
  pointOf,
  scenarios,
  type OutboxState,
  type Point,
  type ScenarioId,
  type ServiceId,
  type Tone,
} from "@/sections/medix/medix-flows";

const HOP_MS = 520;
const PAUSE_MS = 420;
const NODE_W = 128;
const NODE_H = 52;

// A thin colour tab per kind of part: the gateway, the registry and cache, the domain services.
const nodeTint: Record<ServiceId, string> = {
  client: "var(--ink-soft)",
  gateway: "var(--accent)",
  discovery: "var(--saffron)",
  redis: "var(--saffron)",
  users: "var(--ink)",
  scheduling: "var(--ink)",
  records: "var(--ink)",
};

type LogLine = { id: number; text: string; tone: Tone };
type Packet = { key: number; from: Point; to: Point };

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function MedixArchitecture() {
  const [packet, setPacket] = useState<Packet | null>(null);
  const [pulse, setPulse] = useState<ServiceId | null>(null);
  const [outbox, setOutbox] = useState<Partial<Record<ServiceId, OutboxState>>>(
    {},
  );
  const [down, setDown] = useState<Partial<Record<ServiceId, boolean>>>({});
  const [log, setLog] = useState<LogLine[]>([]);
  const [running, setRunning] = useState<ScenarioId | null>(null);

  // Each run gets an id; a newer run makes older loops stop at their next await.
  const runRef = useRef(0);
  const counter = useRef(0);

  async function play(id: ScenarioId) {
    const run = ++runRef.current;
    const alive = () => run === runRef.current;
    setRunning(id);
    setLog([]);
    setOutbox({});

    for (const step of scenarios[id].steps) {
      if (!alive()) return;
      if (step.down)
        setDown((d) => ({ ...d, [step.down!.on]: step.down!.value }));
      if (step.pulse) setPulse(step.pulse);
      if (step.outbox && !step.path)
        setOutbox((o) => ({ ...o, [step.outbox!.on]: step.outbox!.state }));
      setLog((l) => [
        ...l,
        { id: ++counter.current, text: step.log, tone: step.tone ?? "info" },
      ]);

      if (step.path) {
        for (let i = 0; i < step.path.length - 1; i++) {
          if (!alive()) return;
          setPacket({
            key: ++counter.current,
            from: pointOf(step.path[i]),
            to: pointOf(step.path[i + 1]),
          });
          await sleep(HOP_MS);
        }
        if (step.outbox)
          setOutbox((o) => ({ ...o, [step.outbox!.on]: step.outbox!.state }));
      }
      await sleep(PAUSE_MS);
      setPulse(null);
    }
    if (alive()) {
      setPacket(null);
      setRunning(null);
    }
  }

  const recordsDown = Boolean(down.records);
  const buttons: ScenarioId[] = [
    "book",
    "delete",
    recordsDown ? "restart" : "stop",
  ];

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] [&>*]:min-w-0">
      {/* A faint dot grid gives the diagram a drafting-table surface. */}
      <figure className="relative rounded-2xl border border-line bg-paper-2 bg-[radial-gradient(var(--line)_1px,transparent_1px)] bg-[size:22px_22px] p-2 md:p-4">
        {/* On phones the diagram keeps a readable size and scrolls sideways (no visible bar); from md up it simply fits. */}
        <DragScroll innerClassName="pb-3 md:overflow-visible md:pb-0" railClassName="text-accent inset-x-6 bottom-0">
          <svg
            viewBox="0 0 860 470"
            className="h-auto w-full min-w-[600px] md:min-w-0"
            role="img"
            aria-labelledby="medix-diagram-title"
          >
            <title id="medix-diagram-title">
              Medix architecture: a React client calls a Symfony gateway, which
              reads routes from Redis and Discovery and forwards to the Users,
              Scheduling and Records services. Services and Discovery publish
              events to a RabbitMQ bus.
            </title>
            <defs>
              <filter
                id="medix-shadow"
                x="-20%"
                y="-20%"
                width="140%"
                height="160%"
              >
                <feDropShadow
                  dx="0"
                  dy="3"
                  stdDeviation="4"
                  floodColor="#161112"
                  floodOpacity="0.12"
                />
              </filter>
            </defs>

            {/* RabbitMQ bus */}
            <line
              x1={BUS_X}
              y1={30}
              x2={BUS_X}
              y2={BUS_BOTTOM}
              className="stroke-accent"
              strokeWidth={5}
              strokeLinecap="round"
              opacity={0.55}
            />
            <text
              x={BUS_X + 20}
              y={225}
              className="fill-ink-soft font-mono text-[12px] tracking-[0.18em]"
              transform={`rotate(90 ${BUS_X + 20} 225)`}
              textAnchor="middle"
            >
              RABBITMQ
            </text>

            {edges.map(([a, b]) => {
              const p = pointOf(a);
              const q = pointOf(b);
              const dimmed =
                (down.records && (a === "records" || b === "records")) || false;
              return (
                <line
                  key={`${a}-${b}`}
                  x1={p.x}
                  y1={p.y}
                  x2={q.x}
                  y2={q.y}
                  className="stroke-ink"
                  strokeWidth={1}
                  opacity={dimmed ? 0.08 : 0.22}
                  strokeDasharray={dimmed ? "4 6" : undefined}
                />
              );
            })}

            {nodes.map((node) => {
              const isDown = Boolean(down[node.id]);
              const isPulse = pulse === node.id;
              const box = outbox[node.id];
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.at.x - NODE_W / 2} ${node.at.y - NODE_H / 2})`}
                  opacity={isDown ? 0.45 : 1}
                >
                  <m.rect
                    width={NODE_W}
                    height={NODE_H}
                    rx={10}
                    className={cn(
                      "transition-colors duration-300",
                      isDown
                        ? "fill-paper stroke-danger"
                        : isPulse
                          ? "fill-accent stroke-accent"
                          : "fill-paper stroke-ink/15",
                    )}
                    strokeWidth={isPulse ? 2 : 1}
                    strokeDasharray={isDown ? "5 5" : undefined}
                    filter="url(#medix-shadow)"
                    animate={{ scale: isPulse ? 1.06 : 1 }}
                    style={{
                      transformOrigin: `${NODE_W / 2}px ${NODE_H / 2}px`,
                    }}
                  />
                  <rect
                    x={12}
                    y={15}
                    width={3}
                    height={22}
                    rx={1.5}
                    style={{
                      fill: isPulse ? "var(--accent-ink)" : nodeTint[node.id],
                    }}
                  />
                  <text
                    x={23}
                    y={23}
                    className={cn(
                      "text-[14.5px] font-semibold",
                      isPulse ? "fill-accent-ink" : "fill-ink",
                    )}
                  >
                    {node.label}
                  </text>
                  <text
                    x={23}
                    y={40}
                    className={cn(
                      "font-mono text-[10.5px]",
                      isPulse ? "fill-accent-ink" : "fill-ink-soft",
                    )}
                  >
                    {isDown ? "stopped" : node.tech}
                  </text>
                  <AnimatePresence>
                    {box && (
                      <m.g
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                      >
                        <rect
                          x={0}
                          y={NODE_H + 6}
                          width={NODE_W}
                          height={22}
                          rx={11}
                          className={
                            box === "pending" ? "fill-saffron" : "fill-accent"
                          }
                        />
                        <text
                          x={NODE_W / 2}
                          y={NODE_H + 21}
                          textAnchor="middle"
                          className="fill-paper text-[11px] font-semibold"
                        >
                          outbox: {box}
                        </text>
                      </m.g>
                    )}
                  </AnimatePresence>
                </g>
              );
            })}

            {packet && (
              <m.circle
                key={packet.key}
                r={7}
                className="fill-saffron stroke-paper"
                strokeWidth={2}
                initial={{ cx: packet.from.x, cy: packet.from.y }}
                animate={{ cx: packet.to.x, cy: packet.to.y }}
                transition={{
                  duration: HOP_MS / 1000,
                  ease: [0.45, 0, 0.25, 1],
                }}
              />
            )}
          </svg>
        </DragScroll>
        <figcaption className="px-2 pt-2 text-xs text-ink-soft">
          <span className="md:hidden">Drag or swipe to see the whole system. </span>A
          simplified replay. Event names, timings and the error shape come from
          the Medix source.
        </figcaption>
      </figure>

      <div className="relative flex flex-col gap-4">
        <TryHint done={log.length > 0} arrow="down-right" floating>
          run a scenario
        </TryHint>
        <GlowFrame done={log.length > 0} className="[--glow-radius:1.25rem]">
          <div
            className="flex flex-wrap gap-2 rounded-[1.25rem] bg-paper p-2"
            role="group"
            aria-label="Run a scenario"
          >
            {buttons.map((id) => (
              <Button
                key={id}
                size="sm"
                variant={running === id ? "default" : "outline"}
                onClick={() => play(id)}
                aria-pressed={running === id}
              >
                {scenarios[id].label}
              </Button>
            ))}
          </div>
        </GlowFrame>
        {/* The log keeps its dark terminal look; in dark mode a hairline edge and lifted tone keep it visible. */}
        <div className="flex min-h-64 flex-1 flex-col overflow-hidden rounded-xl bg-[#0c0909] ring-1 ring-black/5 dark:bg-[#1a1214] dark:ring-white/10">
          <p className="flex items-center gap-1.5 border-b border-white/[0.08] px-4 py-2.5 font-mono text-[11px] text-white/45">
            <span className="size-2 rounded-full bg-[#e0605a]/80" />
            <span className="size-2 rounded-full bg-[#d9a64a]/80" />
            <span className="size-2 rounded-full bg-[#5fae6e]/80" />
            <span className="ml-2">event log</span>
          </p>
          <ol
            aria-live="polite"
            className="flex-1 space-y-1.5 p-4 font-mono text-[0.78rem] leading-relaxed text-white/85"
          >
            {log.length === 0 && (
              <li className="text-white/50">
                Pick a scenario to watch the request travel.
              </li>
            )}
            {log.map((line, i) => (
              <m.li
                key={line.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  line.tone === "ok" && "text-[#9be3b0]",
                  line.tone === "error" && "text-[#ff9a8f]",
                )}
              >
                <span className="mr-3 select-none text-white/35">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {line.text}
              </m.li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
