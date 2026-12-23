// The Medix diagram is data: node positions, edges, and scenarios made of steps.
// Every step below mirrors a real code path in the Medix repositories.

export type ServiceId = "client" | "gateway" | "redis" | "discovery" | "users" | "scheduling" | "records";
export type BusTap = "bus:discovery" | "bus:users" | "bus:scheduling" | "bus:records";
export type PointId = ServiceId | BusTap;

export type Point = { x: number; y: number };

export type ServiceNode = {
  id: ServiceId;
  label: string;
  tech: string;
  at: Point;
};

export const BUS_X = 780;

export const nodes: ServiceNode[] = [
  { id: "client", label: "Client", tech: "React 19", at: { x: 80, y: 260 } },
  { id: "gateway", label: "Gateway", tech: "Symfony 8", at: { x: 270, y: 260 } },
  { id: "redis", label: "Route cache", tech: "Redis", at: { x: 120, y: 430 } },
  { id: "discovery", label: "Discovery", tech: "Laravel", at: { x: 270, y: 60 } },
  { id: "users", label: "Users", tech: "Laravel", at: { x: 590, y: 140 } },
  { id: "scheduling", label: "Scheduling", tech: "Laravel", at: { x: 590, y: 260 } },
  { id: "records", label: "Records", tech: "Laravel", at: { x: 590, y: 380 } },
];

const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n])) as Record<ServiceId, ServiceNode>;

const busTaps: Record<BusTap, Point> = {
  "bus:discovery": { x: BUS_X, y: 60 },
  "bus:users": { x: BUS_X, y: 140 },
  "bus:scheduling": { x: BUS_X, y: 260 },
  "bus:records": { x: BUS_X, y: 380 },
};

export function pointOf(id: PointId): Point {
  return id.startsWith("bus:") ? busTaps[id as BusTap] : nodeById[id as ServiceId].at;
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
];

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
      { path: ["client", "gateway"], log: "GET /api/v1/records/visits" },
      { path: ["gateway", "discovery", "gateway"], log: "discovery lists healthy services only: records is gone" },
      { path: ["gateway", "client"], tone: "error", log: '404 { code: "NOT_FOUND", request_id }' },
    ],
  },
  restart: {
    id: "restart",
    label: "Restart Records",
    steps: [
      { down: { on: "records", value: false }, log: "records started" },
      { path: ["records", "discovery"], log: "heartbeat carrying its route table" },
      { pulse: "discovery", tone: "ok", log: "records healthy again, its routes are back" },
    ],
  },
};
