import type { Trip } from "@/content/think/layers";

export type Point = { x: number; y: number };
export type Leg = { ms: number; between: number; from: Point; to: Point; bow?: number; ease: (t: number) => number; back: boolean; tell?: () => void };

export const still = () => 0;
export const steady = (t: number) => t;
export const smooth = (t: number) => t * t * (3 - 2 * t);
export const fall = (t: number) => (t < 0.7 ? (t / 0.7) ** 2 * 0.86 : 0.86 + 0.14 * (1 - ((1 - t) / 0.3) ** 2));

export type Journey = { trip: Trip; at: number; back: boolean; done: boolean } | null;
