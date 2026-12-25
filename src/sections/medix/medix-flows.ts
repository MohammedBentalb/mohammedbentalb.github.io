// The Medix diagram is data: node positions, edges, and scenarios made of steps.
// Every step below mirrors a real code path in the Medix repositories.

export type ServiceId = "client" | "gateway" | "redis" | "discovery" | "users" | "scheduling" | "records";
export type BusTap = "bus:discovery" | "bus:users" | "bus:scheduling" | "bus:records" | "bus:gateway";
/** The gateway reaches the bus along the bottom, under the services: this is its corner. */
export type Waypoint = "gw:low";
export type PointId = ServiceId | BusTap | Waypoint;

export type Point = { x: number; y: number };

export type ServiceNode = {
  id: ServiceId;
  label: string;
  tech: string;
  at: Point;
};

export const BUS_X = 780;
export const BUS_BOTTOM = 458;

// One grid: the client side on the left, the gateway alone in the middle, the four services evenly
// spaced around its height, and the bus on the right.
export const nodes: ServiceNode[] = [
  { id: "client", label: "Client", tech: "React 19", at: { x: 80, y: 228 } },
  { id: "gateway", label: "Gateway", tech: "Symfony 8", at: { x: 290, y: 228 } },
  { id: "redis", label: "Route cache", tech: "Redis", at: { x: 80, y: 60 } },
  { id: "discovery", label: "Discovery", tech: "Laravel", at: { x: 570, y: 60 } },
  { id: "users", label: "Users", tech: "Laravel", at: { x: 570, y: 172 } },
  { id: "scheduling", label: "Scheduling", tech: "Laravel", at: { x: 570, y: 284 } },
  { id: "records", label: "Records", tech: "Laravel", at: { x: 570, y: 396 } },
];

const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n])) as Record<ServiceId, ServiceNode>;

// The links close in on the middle of the bus, mirroring the way they leave the gateway.
const busTaps: Record<BusTap, Point> = {
  "bus:discovery": { x: BUS_X, y: 96 },
  "bus:users": { x: BUS_X, y: 184 },
  "bus:scheduling": { x: BUS_X, y: 272 },
  "bus:records": { x: BUS_X, y: 360 },
  "bus:gateway": { x: BUS_X, y: BUS_BOTTOM },
};

const waypoints: Record<Waypoint, Point> = {
  "gw:low": { x: 400, y: BUS_BOTTOM },
};

export function pointOf(id: PointId): Point {
  if (id.startsWith("bus:")) return busTaps[id as BusTap];
  if (id.startsWith("gw:")) return waypoints[id as Waypoint];
  return nodeById[id as ServiceId].at;
}

export const edges: Array<[PointId, PointId]> = [
  ["client", "gateway"],
  ["gateway", "redis"],
  ["gateway", "discovery"],
  ["gateway", "users"],
  ["gateway", "scheduling"],
  ["gateway", "records"],
  ["discovery", "bus:discovery"],
  ["users", "bus:users"],
  ["scheduling", "bus:scheduling"],
  ["records", "bus:records"],
  ["gateway", "gw:low"],
  ["gw:low", "bus:gateway"],
];

type Curve = [Point, Point, Point, Point];

/**
 * Links that turn a corner say how. Every other link uses the same soft S: it leaves level and
 * arrives level, so the fan out of the gateway and the way into the bus read as one gesture.
 */
const bends: Record<string, [Point, Point]> = {
  "gateway-redis": [{ x: 290, y: 120 }, { x: 250, y: 60 }],
  "gateway-gw:low": [{ x: 290, y: 380 }, { x: 325, y: BUS_BOTTOM }],
  "records-discovery": [{ x: 700, y: 396 }, { x: 700, y: 60 }],
};

/** The curve between two points, the same line in both directions. Along the bus it stays straight. */
export function curveOf(from: PointId, to: PointId): Curve {
  const p = pointOf(from);
  const q = pointOf(to);
  const there = bends[`${from}-${to}`];
  if (there) return [p, there[0], there[1], q];
  const back = bends[`${to}-${from}`];
  if (back) return [p, back[1], back[0], q];
  if (p.x === q.x) return [p, p, q, q];
  const mid = (p.x + q.x) / 2;
  return [p, { x: mid, y: p.y }, { x: mid, y: q.y }, q];
}

export function pathOf(from: PointId, to: PointId) {
  const [p, a, b, q] = curveOf(from, to);
  return `M${p.x} ${p.y}C${a.x} ${a.y} ${b.x} ${b.y} ${q.x} ${q.y}`;
}

/** Points along the curve for the travelling request, closer together at the ends so it starts and lands softly. */
export function stepsAlong(from: PointId, to: PointId, count = 18) {
  const [p, a, b, q] = curveOf(from, to);
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i <= count; i++) {
    const s = i / count;
    const t = s * s * (3 - 2 * s);
    const u = 1 - t;
    const at = (k: "x" | "y") => u * u * u * p[k] + 3 * u * u * t * a[k] + 3 * u * t * t * b[k] + t * t * t * q[k];
    xs.push(at("x"));
    ys.push(at("y"));
  }
  return { xs, ys };
}

export type Tone = "info" | "ok" | "error";
export type OutboxState = "pending" | "published";

export type Step = {
  log: string;
  tone?: Tone;
  /** Moves a packet along this path of points. */
  path?: PointId[];
  pulse?: ServiceId;
  outbox?: { on: ServiceId; state: OutboxState };
  down?: { on: ServiceId; value: boolean };
};

export type ScenarioId = "book" | "delete" | "stop" | "restart";

export type Scenario = {
  id: ScenarioId;
  label: string;
  steps: Step[];
};

export const scenarios: Record<ScenarioId, Scenario> = {
  book: {
    id: "book",
    label: "Book an appointment",
    steps: [
      { path: ["client", "gateway"], log: "POST /api/v1/appointments" },
      { pulse: "gateway", log: "JWT valid, role patient may book" },
      { path: ["gateway", "redis", "gateway"], log: "route matched from the cached table: scheduling" },
      { path: ["gateway", "scheduling"], log: "forwarded with the internal service token" },
      { pulse: "scheduling", outbox: { on: "scheduling", state: "pending" }, log: "appointment and outbox row saved in one transaction" },
      { path: ["scheduling", "bus:scheduling"], outbox: { on: "scheduling", state: "published" }, log: "outbox job publishes appointment.booked" },
      { path: ["scheduling", "gateway", "client"], tone: "ok", log: "201 Created" },
    ],
  },
  delete: {
    id: "delete",
    label: "Delete a user",
    steps: [
      { path: ["client", "gateway"], log: "DELETE /api/v1/users/42" },
      { pulse: "gateway", log: "JWT valid, admin role required and present" },
      { path: ["gateway", "users"], log: "forwarded to users" },
      { pulse: "users", log: "user deleted" },
      { path: ["users", "bus:users"], log: "users publishes user.deleted" },
      { path: ["users", "gateway", "client"], tone: "ok", log: "response sent: the admin doesn't wait for the other services" },
      { path: ["bus:users", "bus:scheduling", "scheduling"], log: "in the background, scheduling consumes user.deleted" },
      {
        pulse: "scheduling",
        outbox: { on: "scheduling", state: "pending" },
        log: "one transaction: delete the appointments, write appointment.deleted to the outbox",
      },
      { path: ["scheduling", "bus:scheduling"], outbox: { on: "scheduling", state: "published" }, log: "outbox job publishes appointment.deleted" },
      { path: ["bus:scheduling", "bus:records", "records"], tone: "ok", log: "records removes the matching visits: every service consistent" },
    ],
  },
  stop: {
    id: "stop",
    label: "Stop the Records service",
    steps: [
      { down: { on: "records", value: true }, tone: "error", log: "records stopped" },
      { pulse: "discovery", log: "no heartbeat from records for 90 s" },
      { pulse: "discovery", outbox: { on: "discovery", state: "pending" }, log: "marked unhealthy, event saved to the outbox" },
      { path: ["discovery", "bus:discovery"], outbox: { on: "discovery", state: "published" }, log: "publishes discovery.service.unhealthy" },
      { path: ["bus:discovery", "bus:gateway", "gw:low", "gateway"], log: "the gateway consumes it" },
      { path: ["gateway", "redis"], pulse: "redis", log: "route cache invalidated" },
      { path: ["redis", "gateway", "discovery"], log: "gateway asks discovery for a fresh route list" },
      { path: ["discovery", "gateway", "redis"], log: "new list cached, without the records routes" },
      { path: ["client", "gateway"], log: "GET /api/v1/records/visits" },
      { path: ["gateway", "redis", "gateway"], log: "no route matches in the cached table" },
      { path: ["gateway", "client"], tone: "error", log: '404 { code: "NOT_FOUND", request_id }' },
    ],
  },
  restart: {
    id: "restart",
    label: "Restart Records",
    steps: [
      { down: { on: "records", value: false }, log: "records started" },
      { path: ["records", "discovery"], log: "heartbeat carrying its route table" },
      { pulse: "discovery", outbox: { on: "discovery", state: "pending" }, log: "marked healthy again, routes saved, events written to the outbox" },
      { path: ["discovery", "bus:discovery"], outbox: { on: "discovery", state: "published" }, log: "publishes discovery.cache.invalidate" },
      { path: ["bus:discovery", "bus:gateway", "gw:low", "gateway"], log: "the gateway consumes it" },
      { path: ["gateway", "redis"], pulse: "redis", log: "route cache invalidated" },
      { path: ["redis", "gateway", "discovery"], log: "gateway asks discovery for a fresh route list" },
      { path: ["discovery", "gateway", "redis"], log: "new list cached, with the records routes back" },
      { path: ["client", "gateway"], log: "GET /api/v1/records/visits" },
      { path: ["gateway", "redis", "gateway"], log: "route matched from the cached table: records" },
      { path: ["gateway", "records", "gateway", "client"], tone: "ok", log: "200 OK" },
    ],
  },
};
