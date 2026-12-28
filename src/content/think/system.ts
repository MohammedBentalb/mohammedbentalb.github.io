/*
  A backend as a scale model. Points on the photo open each part; three requests can be sent through it.
  The points live on the photo itself, in percent of it, so they stay on their object at every size:
  on phones the photo is wider than its window and slides until the point is in view.
*/

export type PartId = "api" | "cache" | "database" | "events" | "clock" | "queue";
export type Spot = PartId | "workers";

export type Part = {
  id: PartId;
  name: string;
  line: string;
  rules: [string, string, string];
  mistake: string;
  /** Which side of the point its label opens on. */
  side: "left" | "right";
};

export const parts: Part[] = [
  {
    id: "api",
    name: "REST API",
    line: "Checks who is asking and sends each request to the right place.",
    side: "right",
    rules: [
      "Honest status codes: 201 created, 409 conflict, 422 invalid, 429 slow down.",
      "An idempotency key makes a repeated payment request run only once.",
      "Long lists use cursor pagination, so page 1,000 costs like page one.",
    ],
    mistake: "Answering 200 OK with an error hidden inside the body.",
  },
  {
    id: "cache",
    name: "Cache",
    line: "Keeps the answers people ask for all day, ready to hand out.",
    side: "right",
    rules: [
      "Every key has a TTL, and a write also deletes its key.",
      "When a hot key expires, one request rebuilds it and the others wait.",
      "Expiry times get a little randomness, so keys do not expire together.",
    ],
    mistake: "Treating the cache as the only copy of the truth.",
  },
  {
    id: "database",
    name: "Database",
    line: "The one source of truth, so I keep it clean and guarded.",
    side: "right",
    rules: [
      "I index the columns I filter and sort on, then check EXPLAIN.",
      "I load related rows together, not one by one, so N+1 never starts.",
      "A small connection pool is shared, and transactions stay short.",
    ],
    mistake: "Adding an index for everything, then wondering why writes are slow.",
  },
  {
    id: "events",
    name: "Events and webhooks",
    line: "Announce what happened, so other parts can react.",
    side: "left",
    rules: [
      "I verify the signature on the raw body before I read it.",
      "I store the event, answer 2xx fast, then process it in the background.",
      "I save each event id, so a second delivery is ignored.",
    ],
    mistake: "Expecting events to arrive once, and in the right order.",
  },
  {
    id: "clock",
    name: "Scheduler",
    line: "Starts the daily and nightly work on time.",
    side: "right",
    rules: [
      "A lock stops a job from overlapping itself. It expires later than the longest run.",
      "The schedule only queues the job, and a worker runs it.",
      "Schedules run in UTC, and every run logs its start and end.",
    ],
    mistake: "A nightly job that fails quietly for weeks before anyone looks.",
  },
  {
    id: "queue",
    name: "Queue and workers",
    line: "Take the heavy jobs, so nobody has to wait for them.",
    side: "left",
    rules: [
      "Jobs can arrive twice, so running one twice must change nothing.",
      "Failed jobs retry with exponential backoff and jitter, up to a limit.",
      "After the last try, a job moves to a dead letter queue.",
    ],
    mistake: "Putting a whole record in the message when an id is enough.",
  },
];

type Step = { at: Spot; say: string };
type Walk = { id: string; label: string; steps: Step[]; lesson: string };

export const walks: Walk[] = [
  {
    id: "read",
    label: "Read the best sellers",
    steps: [
      { at: "api", say: "GET /products/best-sellers comes in." },
      { at: "cache", say: "Not in the cache yet." },
      { at: "database", say: "The database adds up a week of sales." },
      { at: "cache", say: "The result is kept for 60 seconds." },
      { at: "api", say: "200 OK in 46 ms. The next visitor waits 4 ms." },
    ],
    lesson: "The second reader never touches the database. Example times.",
  },
  {
    id: "place",
    label: "Place an order",
    steps: [
      { at: "api", say: "POST /orders, with an idempotency key." },
      { at: "database", say: "The order and its event are saved in one transaction." },
      { at: "cache", say: "The old list is removed from the cache." },
      { at: "api", say: "201 Created. The customer is free to go." },
      { at: "events", say: "order.placed is announced. A second copy changes nothing." },
      { at: "workers", say: "A worker writes the receipt, a moment later." },
    ],
    lesson: "The customer waits for the save, never for the receipt.",
  },
  {
    id: "night",
    label: "Run the nightly job",
    steps: [
      { at: "clock", say: "03:00 UTC. It only queues the job." },
      { at: "queue", say: "The job waits its turn." },
      { at: "workers", say: "A worker picks it up and takes the lock." },
      { at: "database", say: "Old carts are removed, 1,000 at a time." },
      { at: "workers", say: "Lock released. Start and end are written down." },
    ],
    lesson: "Small batches, so nobody notices the cleaning.",
  },
];
