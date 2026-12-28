export function model(usersPerDay: number) {
  const reqPerDay = usersPerDay * 20;
  const avgRps = reqPerDay / 86_400;
  const peakRps = avgRps * 5;
  const gbPerYear = (reqPerDay * 0.1 * 1_000 * 365) / 1e9;
  const cacheGb = (reqPerDay * 0.9 * 0.2 * 10_000) / 1e9;
  const coresAtPeak = peakRps * 0.02;
  const limits = [50, 200, 1_000, 5_000];
  const stage = 1 + limits.filter((l) => peakRps >= l).length;
  return { avgRps, peakRps, gbPerYear, cacheGb, coresAtPeak, stage };
}

/** Slider position 0 to 1 on a log scale, 100 to 10,000,000, kept to three figures so the number stays readable. */
export function usersAt(t: number) {
  const raw = 10 ** (2 + 5 * t);
  const unit = 10 ** Math.max(0, Math.floor(Math.log10(raw) + 1e-9) - 2);
  return Math.round(raw / unit) * unit;
}
export const positionOf = (users: number) => (Math.log10(users) - 2) / 5;

export const whole = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const short = (n: number) =>
  n >= 100
    ? whole.format(n)
    : n >= 1
      ? String(Number(n.toFixed(1)))
      : n.toFixed(2);
const size = (gb: number) =>
  gb >= 1000
    ? `${short(gb / 1000)} TB`
    : gb >= 1
      ? `${short(gb)} GB`
      : `${short(gb * 1000)} MB`;
export const readings = [
  {
    label: "requests a second",
    of: (m: ReturnType<typeof model>) => short(m.avgRps),
  },
  {
    label: "at the busiest moment",
    of: (m: ReturnType<typeof model>) => short(m.peakRps),
  },
  {
    label: "new data a year",
    of: (m: ReturnType<typeof model>) => size(m.gbPerYear),
  },
  {
    label: "cache size, if I add one",
    of: (m: ReturnType<typeof model>) => size(m.cacheGb),
  },
];

export const STEPS = 1000;
export const START = positionOf(10_000);
