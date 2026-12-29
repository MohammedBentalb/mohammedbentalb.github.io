"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import "./kit.css";

/** How a section opens: the thread that leads to it, its title and one plain sentence on what it is about. */
export function SectionLine({ id, lead, children, className }: { id: string; lead?: React.ReactNode; children: React.ReactNode; className?: string }) {
  const thread = useRef<HTMLSpanElement>(null);
  // the slow light on the thread rests while nobody can see it
  useEffect(() => {
    const el = thread.current;
    if (!el) return;
    const eye = new IntersectionObserver(([entry]) => {
      el.dataset.seen = String(entry.isIntersecting);
    });
    eye.observe(el);
    return () => eye.disconnect();
  }, []);
  return (
    <div data-anchor data-arrive-title className={cn("think-line", className)}>
      <span ref={thread} aria-hidden="true" data-arrive-thread className="think-thread">
        <span className="think-thread-line" />
        <span className="think-thread-pulse" />
        {/* a rail as long as the thread: moving it by percent keeps the fall on the compositor */}
        <span className="think-thread-rail">
          <span className="think-thread-dot" />
        </span>
      </span>
      <div>
        <div className="think-mask">
          <h2 id={id}>{children}</h2>
        </div>
        {lead && <p className="think-lead">{lead}</p>}
      </div>
    </div>
  );
}
