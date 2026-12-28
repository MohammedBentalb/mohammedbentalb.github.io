import { useLayoutEffect, useMemo, useRef } from "react";

import type { Principle } from "@/content/think/principles";

import { compare, groups, type Line } from "./compare";

function Lines({ lines, side }: { lines: Line[]; side: "before" | "after" }) {
  return (
    <div className="principles-lines" data-side={side}>
      {lines.map((line, i) => (
        <div key={i} className="principles-row" data-fresh={line.fresh || undefined} style={{ "--in": line.indent, "--l": i } as React.CSSProperties}>
          <span className="principles-ink">
            {groups(line).map((group, k) =>
              typeof group === "string" ? (
                group
              ) : (
                <span key={k} className="principles-group">
                  {group.map((t, n) => (
                    <span key={n} className="principles-word" data-kind={t.kind} data-pair={t.pair}>
                      {t.text}
                    </span>
                  ))}
                </span>
              ),
            )}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Where a word stands inside the box, whatever transforms are running. */
function place(el: HTMLElement, box: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let node: HTMLElement | null = el; node && node !== box; node = node.offsetParent as HTMLElement | null) {
    x += node.offsetLeft;
    y += node.offsetTop;
  }
  return { x, y };
}

export type View = "before" | "after";

export function Code({ principle, view, still }: { principle: Principle; view: View; still: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const { before, after } = useMemo(() => compare(principle), [principle]);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const starts = new Map<string, { x: number; y: number }>();
      el.querySelectorAll<HTMLElement>('[data-side="before"] [data-pair]').forEach((w) => starts.set(w.dataset.pair!, place(w, el)));
      const moves = [...el.querySelectorAll<HTMLElement>('[data-side="after"] [data-pair]')].map((w) => {
        const start = starts.get(w.dataset.pair!)!;
        const end = place(w, el);
        return { w, x: start.x - end.x, y: start.y - end.y };
      });
      for (const { w, x, y } of moves) {
        w.style.setProperty("--dx", `${x}px`);
        w.style.setProperty("--dy", `${y}px`);
      }
    };
    measure();
    // also runs when the mono font arrives, because the text then changes size
    const eye = new ResizeObserver(measure);
    eye.observe(el);
    document.fonts?.ready.then(measure);
    return () => eye.disconnect();
  }, [principle]);

  return (
    <div ref={box} aria-hidden="true" className="principles-code" data-view={view} data-still={still || undefined}>
      <Lines lines={before} side="before" />
      <Lines lines={after} side="after" />
    </div>
  );
}
