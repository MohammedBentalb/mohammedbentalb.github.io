"use client";

import { useEffect, useRef, useState } from "react";
import { DragScroll } from "@/components/drag-scroll";
import { AnimatePresence, m, useInView } from "motion/react";

import { Button } from "@/components/ui/button";
import { GlowFrame, TryHint } from "@/components/interactive-hint";
import { cn } from "@/lib/utils";
import {
  BUS_BOTTOM,
  BUS_X,
  edges,
  nodes,
  pathOf,
  pointOf,
  scenarios,
  stepsAlong,
  type OutboxState,
  type PointId,
  type ScenarioId,
  type ServiceId,
  type Tone,
} from "@/sections/medix/medix-flows";
import { useCalmMotion } from "@/lib/use-calm-motion";

const HOP_MS = 520;
const PAUSE_MS = 420;
const NODE_W = 128;
const NODE_H = 52;
// The part of the drawing that is shown, cropped to its content.
const VIEW = { x: 8, y: 22, w: 806, h: 450 };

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

// The board draws itself the way a request travels: client, gateway, services, then the bus.
const linkOrder = [0, 1, 1, 1, 1, 1, 3, 3, 3, 3, 1, 3];
const nodeAt: Record<ServiceId, number> = {
  client: 0.35,
  gateway: 0.6,
  redis: 0.95,
  discovery: 0.95,
  users: 1.02,
  scheduling: 1.09,
  records: 1.16,
};

type LogLine = { id: number; text: string; tone: Tone };
type Packet = { key: number; from: PointId; to: PointId };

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
  // The log only speaks to screen readers once the visitor has picked something.
  const [asked, setAsked] = useState(false);
  const figureRef = useRef<HTMLElement>(null);
  const played = useRef(false);
  // On phones the diagram follows the request sideways, until the visitor moves it by hand.
  const handsOn = useRef(false);
  const onScreen = useInView(figureRef, { once: true, amount: 0.3 });
  const reduce = useCalmMotion();

  async function play(id: ScenarioId) {
    const run = ++runRef.current;
    const alive = () => run === runRef.current;
    played.current = true;
    handsOn.current = false;
    setRunning(id);
    setLog([]);
    setOutbox({});
    setPulse(null);
    setPacket(null);
    // Deleting a user needs every service up to finish.
    if (id === "delete") setDown({});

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
            from: step.path[i],
            to: step.path[i + 1],
          });
          await sleep(HOP_MS);
          if (!alive()) return;
        }
        if (step.outbox)
          setOutbox((o) => ({ ...o, [step.outbox!.on]: step.outbox!.state }));
      }
      await sleep(PAUSE_MS);
      if (!alive()) return;
      setPulse(null);
    }
    if (alive()) {
      setPacket(null);
      setRunning(null);
    }
  }

  // One request travels by itself the first time the board is seen, so it is never a still picture.
  useEffect(() => {
    if (!onScreen || reduce || played.current) return;
    // when the board draws itself first, the request waits for the last link
    const drawing = figureRef.current?.closest<HTMLElement>("[data-board]")?.dataset.board;
    const start = setTimeout(
      () => {
        if (!played.current) void play("book");
      },
      drawing ? 2100 : 700,
    );
    return () => clearTimeout(start);
  }, [onScreen, reduce]);

  useEffect(() => {
    const box = figureRef.current?.querySelector<HTMLElement>(
      "[data-lenis-prevent-horizontal]",
    );
    if (
      !packet ||
      !box ||
      handsOn.current ||
      box.scrollWidth <= box.clientWidth + 1
    )
      return;
    const x = ((pointOf(packet.to).x - VIEW.x) / VIEW.w) * box.scrollWidth;
    // the services and the bus fit side by side, so show both whenever one of them is reached
    const besideBus = packet.to !== "gw:low" && pointOf(packet.to).x > 450;
    box.scrollTo({
      left: besideBus ? box.scrollWidth : x - box.clientWidth / 2,
      behavior: reduce ? "auto" : "smooth",
    });
  }, [packet, reduce]);

  // Leaving the page stops whatever is still running.
  useEffect(() => {
    const run = runRef;
    return () => {
      run.current++;
    };
  }, []);

  const trail = packet && stepsAlong(packet.from, packet.to);
  const recordsDown = Boolean(down.records);
  const buttons: ScenarioId[] = [
    "book",
    "delete",
    recordsDown ? "restart" : "stop",
  ];

  return (
    <div className="medix-board" data-board="">
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_24rem] xl:gap-12 [&>*]:min-w-0">
        <div>
          <div className="flex flex-col items-start gap-1 lg:flex-row lg:items-center lg:gap-5">
            <TryHint done={log.length > 0} arrow="down-right" beside="lg">
              run a scenario
            </TryHint>
            <GlowFrame
              done={log.length > 0}
              className="max-lg:mt-3 [--glow-radius:1.4rem]"
            >
              <div
                className="flex flex-wrap gap-2 rounded-[1.4rem] bg-paper p-2"
                role="group"
                aria-label="Run a scenario"
              >
                {buttons.map((id, i) => (
                  <Button
                    // by position, so Stop turning into Restart keeps the keyboard focus
                    key={i}
                    size="sm"
                    className={i === 2 ? "max-md:min-w-[12.25rem]" : undefined}
                    variant={running === id ? "default" : "outline"}
                    onClick={() => {
                      setAsked(true);
                      void play(id);
                    }}
                    aria-pressed={running === id}
                  >
                    {scenarios[id].label}
                  </Button>
                ))}
              </div>
            </GlowFrame>
          </div>
          <figure
            ref={figureRef}
            className="relative mt-8 flex flex-col"
            onPointerDown={() => {
              handsOn.current = true;
            }}
          >
            {/* On phones the diagram keeps a readable size and scrolls sideways (no visible bar); from md up it simply fits. */}
            <DragScroll
              innerClassName="pb-3 md:overflow-visible md:pb-0"
              railClassName="text-accent inset-x-6 bottom-0"
            >
              <svg
                viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
                className="h-auto w-full min-w-[600px] md:min-w-0"
                role="img"
                aria-labelledby="medix-diagram-title"
              >
                <title id="medix-diagram-title">
                  Medix architecture: a React client calls a Symfony gateway,
                  which reads routes from Redis and Discovery and forwards to
                  the Users, Scheduling and Records services. Services and
                  Discovery publish events to a RabbitMQ bus.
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
                      floodOpacity="0.28"
                    />
                  </filter>
                </defs>

                {/* RabbitMQ bus */}
                <line
                  x1={BUS_X}
                  y1={30}
                  x2={BUS_X}
                  y2={BUS_BOTTOM}
                  className="board-bus stroke-(--wire)"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
                <text
                  x={BUS_X + 20}
                  y={244}
                  className="board-name fill-(--wire) dark:fill-[#e08493] text-[17px] font-semibold tracking-[0.02em]"
                  transform={`rotate(90 ${BUS_X + 20} 244)`}
                  textAnchor="middle"
                >
                  RabbitMQ
                </text>

                {edges.map(([a, b], i) => {
                  const dimmed =
                    Boolean(down.records) &&
                    (a === "records" || b === "records");
                  return (
                    <path
                      key={`${a}-${b}`}
                      d={pathOf(a, b)}
                      fill="none"
                      className="board-link stroke-(--wire)"
                      style={{ "--at": `${0.55 + linkOrder[i] * 0.2}s` } as React.CSSProperties}
                      strokeWidth={2}
                      opacity={dimmed ? 0.45 : 1}
                      strokeDasharray={dimmed ? "4 6" : undefined}
                    />
                  );
                })}

                {/* behind the cards, so it never runs over their names; the card it reaches lights up */}
                {packet && trail && (
                  <m.circle
                    key={packet.key}
                    r={7}
                    className="medix-packet fill-paper stroke-(--wire)"
                    strokeWidth={3}
                    initial={{ cx: trail.xs[0], cy: trail.ys[0] }}
                    animate={{ cx: trail.xs, cy: trail.ys }}
                    transition={{
                      duration: reduce ? 0 : HOP_MS / 1000,
                      ease: "linear",
                    }}
                  />
                )}

                {nodes.map((node) => {
                  const isDown = Boolean(down[node.id]);
                  const isPulse = pulse === node.id;
                  const box = outbox[node.id];
                  return (
                    <g
                      key={node.id}
                      className="board-node"
                      style={{ "--at": `${nodeAt[node.id]}s` } as React.CSSProperties}
                      transform={`translate(${node.at.x - NODE_W / 2} ${node.at.y - NODE_H / 2})`}
                    >
                      <m.rect
                        width={NODE_W}
                        height={NODE_H}
                        rx={10}
                        className={cn(
                          "transition-colors duration-150",
                          isDown
                            ? "fill-paper-2 stroke-danger"
                            : isPulse
                              ? "fill-(--wire) stroke-(--wire)"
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
                          fill: isPulse
                            ? "var(--accent-ink)"
                            : nodeTint[node.id],
                        }}
                      />
                      <text
                        x={23}
                        y={23}
                        className={cn(
                          "text-[14.5px] font-semibold transition-colors duration-150",
                          isPulse ? "fill-accent-ink" : "fill-ink",
                        )}
                      >
                        {node.label}
                      </text>
                      <text
                        x={23}
                        y={40}
                        className={cn(
                          "font-mono text-[10.5px] transition-colors duration-150",
                          isPulse
                            ? "fill-accent-ink"
                            : isDown
                              ? "fill-ink"
                              : "fill-ink-soft",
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
                                box === "pending" ? "fill-saffron" : "fill-ink"
                              }
                            />
                            <text
                              x={NODE_W / 2}
                              y={NODE_H + 21}
                              textAnchor="middle"
                              className={cn(
                                "text-[11px] font-semibold",
                                box === "pending"
                                  ? "fill-[#161112]"
                                  : "fill-paper",
                              )}
                            >
                              outbox: {box}
                            </text>
                          </m.g>
                        )}
                      </AnimatePresence>
                    </g>
                  );
                })}
              </svg>
            </DragScroll>
            <figcaption className="mt-auto pt-5 text-xs text-ink/80">
              <span className="md:hidden">
                Drag or swipe to see the whole system.{" "}
              </span>
              A simplified replay. Event names, timings and the error shape come
              from the Medix source.
            </figcaption>
          </figure>
        </div>

        {/* What happens, line by line, in a terminal. */}
        <div className="medix-terminal">
          <p className="flex items-center gap-1.5 border-b border-white/[0.09] px-5 py-3 font-mono text-[11px] text-white/60">
            <span className="size-2 rounded-full bg-[#e0605a]" />
            <span className="size-2 rounded-full bg-[#d9a64a]" />
            <span className="size-2 rounded-full bg-[#5fae6e]" />
            <span className="ml-2">event log</span>
          </p>
          <ol
            aria-live={asked ? "polite" : "off"}
            className="flex-1 space-y-1.5 p-5 font-mono text-[0.78rem] leading-relaxed text-white/85"
          >
            {log.length === 0 && (
              <li className="text-white/60">
                Pick a scenario to watch the request travel.
              </li>
            )}
            {log.map((line, i) => (
              <m.li
                key={line.id}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className={cn(
                  "grid grid-cols-[1.9rem_minmax(0,1fr)] [overflow-wrap:anywhere]",
                  line.tone === "ok" && "text-[#9be3b0]",
                  line.tone === "error" && "text-[#ff9a8f]",
                )}
              >
                <span className="select-none text-white/50">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{line.text}</span>
              </m.li>
            ))}
            <li aria-hidden="true" className="medix-cursor" />
          </ol>
        </div>
      </div>
    </div>
  );
}
