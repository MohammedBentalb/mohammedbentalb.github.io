import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { questions } from "@/content/think/questions";
import { useArrive } from "@/lib/use-arrive";

import { first } from "./ground";

/**
 * One sentence, five fragments. A changed fragment is wiped, then written again word by word;
 * the words after it slide to their new places instead of jumping.
 */
export function Sentence({ picks, last }: { picks: number[]; last: number | null }) {
  const plan = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLParagraphElement>(null);
  const places = useRef(new Map<string, DOMRect>());
  const [shown, setShown] = useState(first);
  useArrive(plan);

  useEffect(() => {
    if (picks.every((p, i) => p === shown[i])) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wiped = setTimeout(
      () => {
        places.current.clear();
        line.current
          ?.querySelectorAll<HTMLElement>("[data-word]")
          .forEach((w) =>
            places.current.set(w.dataset.word!, w.getBoundingClientRect()),
          );
        setShown(picks);
      },
      calm ? 0 : 220,
    );
    return () => clearTimeout(wiped);
  }, [picks, shown]);

  useLayoutEffect(() => {
    const el = line.current;
    if (
      !el ||
      !places.current.size ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const words = [...el.querySelectorAll<HTMLElement>("[data-word]")];
    words.forEach((w) =>
      w.getAnimations().forEach((a) => a.id === "slide" && a.cancel()),
    );
    const moves = words.map((w) => ({
      w,
      was: places.current.get(w.dataset.word!),
      is: w.getBoundingClientRect(),
    }));
    for (const { w, was, is } of moves) {
      if (!was) continue;
      const x = was.left - is.left;
      const y = was.top - is.top;
      if (Math.abs(x) < 1 && Math.abs(y) < 1) continue;
      // a word that changes line waits until the others have moved, so they never cross
      const steps =
        Math.abs(y) > 4
          ? [{ opacity: 0 }, { opacity: 0, offset: 0.55 }, { opacity: 1 }]
          : [{ translate: `${x}px 0` }, { translate: "0 0" }];
      w.animate(steps, {
        duration: 560,
        easing: Math.abs(y) > 4 ? "linear" : "cubic-bezier(.2,.8,.2,1)",
        id: "slide",
      });
    }
    places.current.clear();
  }, [shown]);

  const lead = ["So", "I"];
  return (
    <div ref={plan} className="questions-plan">
    <h3>The plan, from these answers</h3>
    <p
      ref={line}
      className="think-hand questions-sentence"
      data-fresh={last === null || undefined}
      aria-live={last === null ? undefined : "polite"}
      aria-atomic="true"
    >
      {lead.map((w, i) => (
        <span key={w} className="questions-lead">
          <span
            className="questions-word"
            style={{ "--w": i } as React.CSSProperties}
          >
            {w}
          </span>{" "}
        </span>
      ))}
      {questions.map((q, i) => {
        const text = q.answers[shown[i]].writes.split(" ");
        return (
          <span
            key={i}
            className="questions-fragment"
            data-new={last === i || undefined}
            data-wipe={picks[i] !== shown[i] || undefined}
          >
            {text.map((w, k) => (
              <span key={`${shown[i]}-${k}`}>
                <span
                  data-word={`${i}-${shown[i]}-${k}`}
                  className="questions-word"
                  data-write={
                    (last === i && picks[i] === shown[i]) || undefined
                  }
                  style={
                    { "--w": 2 + i * 7 + k, "--k": k } as React.CSSProperties
                  }
                >
                  {w}
                </span>{" "}
              </span>
            ))}
          </span>
        );
      })}
    </p>
    </div>
  );
}
