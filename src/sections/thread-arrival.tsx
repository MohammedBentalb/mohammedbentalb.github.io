"use client";

import { useEffect, useRef } from "react";

import { useArrive } from "@/lib/use-arrive";

/**
 * The way into a section of the home page: a short thread falls from the one above, and when its dot lands
 * the section opens, as the first case study does under the long thread. Goes inside a `relative` section.
 */
export function ThreadArrival() {
  const mark = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    section.current = mark.current?.closest("section") ?? null;
  }, []);
  useArrive(section);

  return (
    <div ref={mark} aria-hidden="true" data-arrive-title className="case-line">
      <span data-arrive-thread className="case-thread">
        <span className="case-thread-line" />
        <span className="case-thread-rail">
          <span />
        </span>
      </span>
      <span className="thread-end" />
    </div>
  );
}
