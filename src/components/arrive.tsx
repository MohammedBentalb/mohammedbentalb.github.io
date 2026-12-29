"use client";

import { useRef } from "react";

import { useArrive } from "@/lib/use-arrive";

/** A part that comes in when it is scrolled to. What moves in it, and how, is in styles/arrivals.css. */
export function Arrive({ as = "div", ...props }: { as?: "div" | "li" } & React.ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null);
  useArrive(ref);
  const Tag = as as "div"; // both take the same props here
  return <Tag ref={ref} {...props} />;
}
