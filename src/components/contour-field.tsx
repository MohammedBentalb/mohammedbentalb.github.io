"use client";

import { useEffect, useRef } from "react";
import { m, useMotionValue, useSpring, useTransform } from "motion/react";
import { useCalmMotion } from "@/lib/use-calm-motion";

const glide = { stiffness: 90, damping: 22, mass: 0.6 };

/**
 * The island from the hero as a contour map, pressed into the surface behind the text.
 * The lines are barely there; a soft light glides after the pointer and picks them out,
 * then drifts back to the summit when the pointer leaves.
 * Place inside a `relative` parent, before its content.
 */
export function ContourField() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useCalmMotion();
  const targetX = useMotionValue(0);
  const targetY = useMotionValue(0);
  const x = useSpring(targetX, glide);
  const y = useSpring(targetY, glide);
  const backX = useTransform(x, (v) => -v);
  const backY = useTransform(y, (v) => -v);

  useEffect(() => {
    const field = ref.current;
    const host = field?.parentElement;
    if (!field || !host) return;
    const rest = () => {
      targetX.set(field.clientWidth * 0.78);
      targetY.set(field.clientHeight * 0.4);
    };
    const size = new ResizeObserver(() => {
      rest();
      x.jump(targetX.get());
      y.jump(targetY.get());
    });
    size.observe(field);
    const move = (e: PointerEvent) => {
      const r = field.getBoundingClientRect();
      targetX.set(e.clientX - r.left);
      targetY.set(e.clientY - r.top);
    };
    const follows = !reduce && window.matchMedia("(hover: hover)").matches;
    if (follows) {
      host.addEventListener("pointermove", move);
      host.addEventListener("pointerleave", rest);
    }
    return () => {
      size.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", rest);
    };
  }, [reduce, targetX, targetY, x, y]);

  return (
    <div ref={ref} aria-hidden="true" className="contour-field">
      <div className="contour-lines" />
      <m.div style={{ x, y }} className="contour-light">
        <m.div style={{ x: backX, y: backY }} className="contour-lines" />
      </m.div>
    </div>
  );
}
