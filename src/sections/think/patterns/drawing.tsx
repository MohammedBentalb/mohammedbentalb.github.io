import { useRef } from "react";

import { useLoopWhileSeen } from "@/sections/think/kit/use-loop-while-seen";

import type { Part, Plate } from "./drawings";

/** The lines are drawn first, for this long, then the picture starts to live. In ms. */
export const INKING = 1500;

export function Drawing({ plate, onEnd }: { plate: Plate; onEnd: () => void }) {
  const svg = useRef<SVGSVGElement>(null);
  const clock = useRef(-INKING);
  useLoopWhileSeen(svg, (delta) => {
    const length = plate.seconds * 1000;
    const before = Math.floor(clock.current / length);
    clock.current += delta;
    if (clock.current < 0 || !svg.current) return;
    if (before >= 0 && Math.floor(clock.current / length) > before) onEnd();
    const poses = plate.move((clock.current / 1000 / plate.seconds) % 1);
    svg.current.querySelectorAll<SVGElement>("[data-part]").forEach((el) => {
      const pose = poses[el.dataset.part!];
      if (pose.at !== undefined) el.setAttribute("transform", pose.at);
      if (pose.d !== undefined) el.setAttribute("d", pose.d);
      if (pose.seen !== undefined) el.setAttribute("opacity", String(pose.seen));
      if (pose.offset !== undefined) el.setAttribute("stroke-dashoffset", String(pose.offset));
    });
  });
  const start = plate.move(0);
  const part: Part = (name) => {
    const pose = start[name];
    return { "data-part": name, transform: pose.at, d: pose.d, opacity: pose.seen, strokeDashoffset: pose.offset };
  };
  return (
    <svg ref={svg} viewBox="0 0 320 200" aria-hidden="true" className="patterns-plate">
      {plate.draw(part)}
    </svg>
  );
}
