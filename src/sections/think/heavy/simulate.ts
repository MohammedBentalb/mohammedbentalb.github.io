export const JOBS = 12;
export const SLOTS = 6;
export const WORK = 8; // seconds one report takes

export function simulate(jobs: number, workers: number, slots = SLOTS) {
  const active = Math.min(workers, slots);
  return Array.from({ length: jobs }, (_, i) => ({
    job: i + 1,
    lane: (i % active) + 1,
    start: Math.floor(i / active) * WORK,
    finish: (Math.floor(i / active) + 1) * WORK,
  }));
}
