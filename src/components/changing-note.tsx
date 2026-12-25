"use client";

import { useEffect, useRef, useState } from "react";

import { site } from "@/content/site";
import { cn } from "@/lib/utils";
import { useCalmMotion } from "@/lib/use-calm-motion";

const time = () => new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: site.timezone });

const notes: (() => string)[] = [
  () => "hello, bonjour, salam",
  () => `it's ${time()} here in Morocco`,
  () => "tell me what you want to build",
  () => "I read every message myself",
];

const HOLD = 3400;

/** A handwritten note that is wiped and written again, in the same hand as the "try it" hints. */
export function ChangingNote({ className }: { className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useCalmMotion();
  const [note, setNote] = useState({ n: 0, text: notes[0]() });

  // Turns only while it can be seen; stays on the first note for visitors who prefer less motion.
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const watch = new IntersectionObserver(([entry]) => {
      clearInterval(timer);
      if (entry.isIntersecting) timer = setInterval(() => setNote(({ n }) => ({ n: n + 1, text: notes[(n + 1) % notes.length]() })), HOLD);
    });
    watch.observe(el);
    return () => {
      watch.disconnect();
      clearInterval(timer);
    };
  }, [reduce]);

  return (
    <p ref={ref} aria-hidden="true" className={cn("changing-note", className)}>
      <span key={note.n}>{note.text}</span>
    </p>
  );
}
