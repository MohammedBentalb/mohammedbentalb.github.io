import { memo, type RefObject, useEffect, useMemo, useRef } from "react";

import { useLoopWhileSeen } from "@/sections/think/kit/use-loop-while-seen";

import { START } from "./model";

type P3 = [number, number, number];
/** x runs down to the right, y down to the left, z up. Every model uses these same three axes. */
const iso = ([x, y, z]: P3) =>
  `${((x - y) * 0.866).toFixed(1)} ${((x + y) * 0.42 - z).toFixed(1)}`;
const face = (...points: P3[]) => `M${points.map(iso).join("L")}Z`;
const run = (...points: P3[]) => `M${points.map(iso).join("L")}`;
/** The three visible sides of a block, lightest on top. */
function Block({
  x,
  y,
  w,
  d,
  h,
  z = 0,
}: {
  x: number;
  y: number;
  w: number;
  d: number;
  h: number;
  z?: number;
}) {
  const X = x + w;
  const Y = y + d;
  const H = z + h;
  return (
    <>
      <path
        className="s-left"
        d={face([x, Y, z], [X, Y, z], [X, Y, H], [x, Y, H])}
      />
      <path
        className="s-right"
        d={face([X, y, z], [X, Y, z], [X, Y, H], [X, y, H])}
      />
      <path
        className="s-top"
        d={face([x, y, H], [X, y, H], [X, Y, H], [x, Y, H])}
      />
    </>
  );
}

/** A flat rectangle on the wall that faces down-left: from x0 to x1, z0 to z1. */
const plate = (y: number, x0: number, x1: number, z0: number, z1: number) =>
  face([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]);

/** A server: drive bays, vents and one light. */
function Server({ w = 46, h = 62, x = 0 }: { w?: number; h?: number; x?: number }) {
  const r = w / 2;
  const [a, b] = [x - r, x + r];
  return (
    <>
      <Block x={a} y={-r} w={w} d={w} h={h} />
      {[0.72, 0.5].map((z) => (
        <path key={z} className="s-dark" d={plate(r, a + w * 0.13, b - w * 0.13, h * z, h * (z + 0.15))} />
      ))}
      <path
        className="s-fine"
        d={[0.16, 0.24, 0.32].map((z) => run([a + w * 0.13, r, h * z], [x + w * 0.12, r, h * z])).join("")}
      />
      <path className="s-warm" d={plate(r, b - w * 0.27, b - w * 0.13, h * 0.17, h * 0.31)} />
    </>
  );
}

/** A load balancer: one line comes in, three go out. */
function Balancer() {
  return (
    <>
      <Block x={-36} y={-17} w={72} d={34} h={36} />
      <path className="s-dark" d={plate(17, -30, 30, 5, 31)} />
      <path
        className="s-line"
        d={`${run([-24, 17, 18], [-4, 17, 18], [16, 17, 27], [24, 17, 27])}${run([-4, 17, 18], [24, 17, 18])}${run([-4, 17, 18], [16, 17, 9], [24, 17, 9])}`}
      />
      <path className="s-warm" d={[27, 18, 9].map((z) => plate(17, 22, 27, z - 2.5, z + 2.5)).join("")} />
    </>
  );
}

/** A rack of memory: some answers are warm, ready to hand out. */
function Rack() {
  return (
    <>
      <Block x={-34} y={-10} w={68} d={20} h={62} />
      <path className="s-dark" d={plate(10, -30, 30, 4, 58)} />
      {[6, 19, 32, 45].map((z, r) =>
        [-27, -12.5, 2, 16.5].map((x, i) => (
          <path
            key={`${z}${x}`}
            className={(i * 2 + r) % 3 === 0 ? "s-warm" : "s-top s-thin"}
            d={plate(10, x, x + 11, z, z + 9.5)}
          />
        )),
      )}
    </>
  );
}

/** A database: three stacked discs. `splits` cuts it into partitions. */
function Discs({ r, stage, splits = false }: { r: number; stage: number; splits?: boolean }) {
  const a = r;
  const b = r * 0.42;
  const h = r * 0.34;
  const gap = r * 0.09;
  return (
    <>
      {[0, 1, 2].map((i) => {
        const y = -i * (h + gap);
        const n = (v: number) => v.toFixed(1);
        return (
          <g key={i}>
            <path className="s-left" d={`M${n(-a)} ${n(y - h)}V${n(y)}A${n(a)} ${n(b)} 0 0 0 ${n(a)} ${n(y)}V${n(y - h)}`} />
            <path
              className="s-top"
              d={`M${n(-a)} ${n(y - h)}A${n(a)} ${n(b)} 0 0 1 ${n(a)} ${n(y - h)}A${n(a)} ${n(b)} 0 0 1 ${n(-a)} ${n(y - h)}Z`}
            />
            <path className="s-warm" d={`M${n(a * 0.62)} ${n(y + b * 0.38)}l${n(r * 0.1)} ${n(-r * 0.03)}v${n(-r * 0.1)}l${n(-r * 0.1)} ${n(r * 0.03)}z`} />
          </g>
        );
      })}
      {splits && (
        <g className="scale-split" data-on={stage >= 5 || undefined}>
          <path
            className="s-line"
            d={[-0.42, 0.18]
              .map((k) => {
                const x = a * k;
                const half = b * Math.sqrt(1 - k * k);
                const top = -2 * (h + gap) - h;
                return `M${x.toFixed(1)} ${(top - half).toFixed(1)}V${half.toFixed(1)}`;
              })
              .join("")}
          />
        </g>
      )}
    </>
  );
}

/** Workers: small machines in a row, each one takes the next job. */
function Machines() {
  return (
    <>
      {[-34, 0, 34].map((x) => (
        <Server key={x} x={x} w={27} h={42} />
      ))}
    </>
  );
}

/* the crowd: a sunflower pattern, so it stays even at every size */
const crowd = Array.from({ length: 46 }, (_, i) => {
  const a = i * 2.39996;
  const r = 11.5 * Math.sqrt(i + 0.35);
  return {
    x: r * Math.cos(a),
    y: r * Math.sin(a) * 0.62,
    at: i < 3 ? 0 : ((i - 2) / 44) ** 0.9,
  };
}).sort((a, b) => a.y - b.y);

function Crowd() {
  return (
    <>
      {crowd.map((p) => (
        <g
          key={p.x}
          data-person={p.at.toFixed(3)}
          data-here={p.at <= START ? "" : undefined}
          transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`}
        >
          <path d="M-2.9 -10.5C-2.9 -13 2.9 -13 2.9 -10.5L1.3 0H-1.3Z" />
          <circle cy={-15.6} r={2.5} />
        </g>
      ))}
    </>
  );
}

type PartId =
  | "people"
  | "gate"
  | "app"
  | "appB"
  | "appC"
  | "cache"
  | "db"
  | "replica"
  | "workers"
  | "service";
export const parts: { id: PartId; stage: number; label: string }[] = [
  { id: "appC", stage: 4, label: "copy" },
  { id: "service", stage: 5, label: "separate service" },
  { id: "cache", stage: 2, label: "cache" },
  { id: "replica", stage: 4, label: "read replica" },
  { id: "appB", stage: 4, label: "copy" },
  { id: "people", stage: 1, label: "people" },
  { id: "gate", stage: 4, label: "load balancer" },
  { id: "db", stage: 1, label: "database" },
  { id: "app", stage: 1, label: "app" },
  { id: "workers", stage: 3, label: "workers" },
];

type View = {
  box: string;
  scale: number;
  /** x, y of the ground point, then where its label sits from there */
  spots: Record<PartId, [number, number, number, number]>;
  roads: { id: string; stage: number; d: string; dots: number }[];
  cord: string;
  cordLabel: [number, number];
  splitLabel: [number, number];
};

export const wide: View = {
  box: "0 0 1000 372",
  scale: 1,
  spots: {
    people: [92, 218, 0, 66],
    gate: [285, 206, 0, 52],
    app: [474, 262, -24, 41],
    appB: [548, 158, 0, 43],
    appC: [430, 78, 0, 43],
    cache: [704, 84, -22, 44],
    db: [796, 206, 0, 52],
    replica: [932, 104, 24, 42],
    workers: [672, 322, 0, 46],
    service: [285, 82, -108, 4],
  },
  roads: [
    {
      id: "in",
      stage: 1,
      d: "M172 212C204 200 244 196 285 206C350 220 384 270 474 262",
      dots: 3,
    },
    {
      id: "data",
      stage: 1,
      d: "M474 262C560 256 584 206 652 194C704 184 736 206 796 206",
      dots: 3,
    },
    {
      id: "cache",
      stage: 2,
      d: "M474 262C560 256 588 208 640 184C672 168 668 118 704 84",
      dots: 3,
    },
    { id: "inB", stage: 4, d: "M285 206C360 206 440 150 548 158", dots: 3 },
    { id: "inC", stage: 4, d: "M285 206C356 196 340 82 430 78", dots: 3 },
    {
      id: "dataB",
      stage: 4,
      d: "M548 158C596 162 606 200 652 194C704 184 736 206 796 206",
      dots: 2,
    },
    { id: "cacheC", stage: 4, d: "M430 78C520 40 606 104 704 84", dots: 2 },
    { id: "copy", stage: 4, d: "M796 206C872 200 862 128 932 104", dots: 2 },
    { id: "service", stage: 5, d: "M285 206C330 160 326 116 285 82", dots: 3 },
  ],
  cord: "M474 262C510 338 588 352 672 318",
  cordLabel: [580, 320],
  splitLabel: [796, 283],
};

/** Phones: the same parts, standing from top to bottom. */
export const tall: View = {
  box: "0 6 350 414",
  scale: 0.6,
  spots: {
    people: [175, 46, -82, -2],
    gate: [175, 136, -86, -10],
    app: [175, 222, 46, 2],
    appB: [58, 212, 16, 40],
    appC: [292, 212, 14, 40],
    cache: [58, 326, 0, 34],
    db: [175, 366, 0, 48],
    replica: [298, 390, 4, 27],
    workers: [290, 310, 14, 36],
    service: [300, 104, -10, 32],
  },
  roads: [
    {
      id: "in",
      stage: 1,
      d: "M175 66C186 88 164 112 175 136C188 164 164 190 175 222",
      dots: 3,
    },
    {
      id: "data",
      stage: 1,
      d: "M175 222C186 250 166 268 175 286C184 306 168 330 175 366",
      dots: 3,
    },
    {
      id: "cache",
      stage: 2,
      d: "M175 222C186 250 170 276 140 286C112 294 92 296 58 326",
      dots: 3,
    },
    { id: "inB", stage: 4, d: "M175 136C160 178 90 164 58 212", dots: 3 },
    { id: "inC", stage: 4, d: "M175 136C190 178 260 164 292 212", dots: 3 },
    {
      id: "dataB",
      stage: 4,
      d: "M292 212C262 262 184 238 175 286C170 306 168 330 175 366",
      dots: 2,
    },
    { id: "cacheC", stage: 4, d: "M58 212C28 240 30 290 58 326", dots: 2 },
    { id: "copy", stage: 4, d: "M175 366C220 400 250 400 298 386", dots: 2 },
    { id: "service", stage: 5, d: "M175 124C210 126 240 92 300 96", dots: 2 },
  ],
  cord: "M175 222C190 300 230 316 290 306",
  cordLabel: [236, 346],
  splitLabel: [88, 392],
};

export const Plan = memo(function Plan({
  view,
  stage,
  live,
  className,
}: {
  view: View;
  stage: number;
  live: RefObject<{ now: number }>;
  className: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const flow = useRef<
    { dot: SVGElement; road: number; offset: number; points: DOMPoint[] }[]
  >([]);
  const phase = useRef(0);
  const stageNow = useRef(stage);
  useEffect(() => {
    stageNow.current = stage;
  }, [stage]);

  // read every road once; the loop then only looks positions up
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const measured = new Map<string, DOMPoint[]>();
    el.querySelectorAll<SVGPathElement>("[data-road]").forEach((road) => {
      const length = road.getTotalLength();
      measured.set(
        road.dataset.road!,
        Array.from({ length: 81 }, (_, i) =>
          road.getPointAtLength((length * i) / 80),
        ),
      );
    });
    flow.current = [...el.querySelectorAll<SVGElement>("[data-dot]")].map(
      (dot) => ({
        dot,
        road: Number(dot.dataset.stage),
        offset: Number(dot.dataset.offset),
        points: measured.get(dot.dataset.dot!)!,
      }),
    );
    // a first place for each, which is also where they rest with reduced motion
    for (const f of flow.current) {
      const p = f.points[Math.round(((f.offset + 0.4) % 1) * 80)];
      f.dot.setAttribute(
        "transform",
        `translate(${p.x} ${p.y}) rotate(${f.dot.dataset.tilt ?? 0})`,
      );
    }
  }, []);

  useLoopWhileSeen(svg, (delta) => {
    // more people, quicker traffic
    phase.current += delta / (5200 - 3000 * live.current.now);
    for (const f of flow.current) {
      if (f.road > stageNow.current) continue;
      const at = ((phase.current + f.offset) % 1) * 80;
      const i = Math.floor(at);
      const a = f.points[i];
      const b = f.points[Math.min(80, i + 1)];
      const x = a.x + (b.x - a.x) * (at - i);
      const y = a.y + (b.y - a.y) * (at - i);
      f.dot.setAttribute(
        "transform",
        `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${f.dot.dataset.tilt ?? 0})`,
      );
    }
  });

  const drawings = useMemo<Record<PartId, React.ReactNode>>(
    () => ({
      people: <Crowd />,
      gate: <Balancer />,
      app: <Server />,
      appB: <Server />,
      appC: <Server />,
      cache: <Rack />,
      db: <Discs r={58} stage={stage} splits />,
      replica: <Discs r={40} stage={stage} />,
      workers: <Machines />,
      service: <Server w={34} h={50} />,
    }),
    [stage],
  );
  const state = (from: number) => ({
    "data-on": stage >= from || undefined,
    "data-new": (stage === from && from > 1) || undefined,
  });

  return (
    <svg
      ref={svg}
      viewBox={view.box}
      aria-hidden="true"
      className={`scale-drawing ${className}`}
    >
      {view.roads.map((r) => (
        <g key={r.id} className="scale-road" {...state(r.stage)}>
          <path d={r.d} className="scale-pencil" />
          <path
            d={r.d}
            data-road={r.id}
            pathLength={1}
            className="scale-inked"
          />
        </g>
      ))}
      <g className="scale-road" {...state(3)}>
        <path d={view.cord} className="scale-pencil" />
        <path
          d={view.cord}
          data-road="cord"
          pathLength={1}
          className="scale-inked"
        />
      </g>
      {view.roads.map((r) => (
        <g key={r.id} className="scale-dots" {...state(r.stage)}>
          {Array.from({ length: r.dots }, (_, i) => (
            <circle
              key={i}
              r={3.4}
              data-dot={r.id}
              data-stage={r.stage}
              data-offset={(i / r.dots + r.d.length * 0.013).toFixed(3)}
            />
          ))}
        </g>
      ))}
      <g className="scale-dots scale-slips" {...state(3)}>
        {[-4, 3, -2, 4].map((tilt, i) => (
          <g
            key={tilt}
            data-dot="cord"
            data-stage={3}
            data-offset={i / 4}
            data-tilt={tilt}
          >
            <path d="M-6 0H6V13L2.5 16H-6Z" />
            <path d="M-3 5H3M-3 9H3" />
          </g>
        ))}
      </g>
      {parts.map((p) => {
        const [x, y] = view.spots[p.id];
        return (
          <g key={p.id} transform={`translate(${x} ${y}) scale(${view.scale})`}>
            <g className={`scale-part scale-${p.id}`} {...state(p.stage)}>
              {drawings[p.id]}
            </g>
          </g>
        );
      })}
      <g className="scale-labels">
        {parts.map((p) => {
          const [x, y, dx, dy] = view.spots[p.id];
          return (
            <text key={p.id} x={x + dx} y={y + dy} {...state(p.stage)}>
              {p.label}
            </text>
          );
        })}
        <text x={view.cordLabel[0]} y={view.cordLabel[1]} {...state(3)}>
          queue
        </text>
        <text x={view.splitLabel[0]} y={view.splitLabel[1]} {...state(5)}>
          in partitions
        </text>
      </g>
    </svg>
  );
});
