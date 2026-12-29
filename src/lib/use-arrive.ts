"use client";

import { type RefObject, useEffect, useRef } from "react";

/*
  What every section of "How I think" shares, so the page moves as one thing. A section arrives in one strict
  order, and each step is started by the END of the one before it, never by a clock of its own:

    1. the thread runs down to the section with its dot at the tip     data-fall
    2. the dot lands, and only then draws a line out to the side       data-hit
    3. the line is drawn, and only then the title rises from under it  data-arrive="go"
    4. the main object unfolds (.think-open), its details follow (.think-rise), from the top down

  The dot of the next section does not leave before the section above it has finished moving.

  The server's markup is always the finished state. After mounting, a section still below the screen gets
  data-arrive="wait" and sleeps. Without scripts or with reduced motion nothing is set.
*/

/** How much of the foot of the screen the thread must have cleared before its dot falls, so the fall is seen. */
const START = 0.1;
/** The longest a dot waits for the section above it, in ms. */
const PATIENCE = 900;
/** Once the landing point is this high on the screen, the dot waits no more. */
const HURRY = 0.72;
/** What a part waits after its title starts to rise, in ms, then how fast the opening travels down, in pixels per ms, and the longest it may take. */
const AFTER_TITLE = 240;
const WAVE = 1.5;
const WAVE_MAX = 420;
/** How much of the foot of the screen a part may still be under when it opens. */
const NEAR = 0.1;
/** If the browser never reports the end of an animation, the section opens anyway. */
const SAFETY = 2600;
/** Sent on a section as its title starts to rise. */
const HIT = "think:hit";
/** On a window this tall, in pixels, nothing waits: search engines read pages that way. */
const TALL = 2600;

/** Is something in this section still on its way in? What loops for ever does not count. */
function moving(section: Element) {
  return section.getAnimations({ subtree: true }).some((a) => {
    const end = Number(a.effect?.getComputedTiming().endTime ?? 0);
    return a.playState === "running" && end !== Infinity && end - Number(a.currentTime ?? 0) > 180;
  });
}

/*
  On a section (it holds a [data-arrive-title]) this runs the steps above. On a part inside one, the part waits for
  the title of its section, then opens in its turn, or later, when it is scrolled into view.
*/
export function useArrive(ref: RefObject<HTMLElement | null>, { amount = 0.22, onArrive }: { amount?: number; onArrive?: () => void } = {}) {
  const callback = useRef(onArrive);
  useEffect(() => {
    callback.current = onArrive;
  });
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerHeight > TALL || el.getBoundingClientRect().top < window.innerHeight * 0.92) {
      callback.current?.();
      return;
    }
    el.dataset.arrive = "wait";
    const title = el.querySelector("[data-arrive-title]");
    const thread = title?.querySelector("[data-arrive-thread]");
    const section = title ? null : el.closest<HTMLElement>("section");
    const stop = new AbortController();
    const { signal } = stop;
    // the keyboard can get inside before the scroll does; focus on the section itself is only a link landing there
    const onFocus = (event: FocusEvent) => event.target !== el && arrive();
    let timer = 0;
    let open = false;
    let near = false;
    let seen = false;
    let played = false;

    const play = () => {
      if (!open || !seen || played) return;
      played = true;
      callback.current?.();
    };
    const arrive = () => {
      if (open) return;
      open = true;
      window.clearTimeout(timer);
      if (title) el.dataset.hit = "true";
      el.dataset.arrive = "go";
      if (title) el.dispatchEvent(new Event(HIT));
      play();
    };
    // every observer names the document as its root: inside a frame the margins are ignored without it
    const watch = (target: Element, share: number, then: () => void) => {
      const eye = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          eye.disconnect();
          then();
        },
        // whatever is already above the screen counts as reached, so a jump never leaves a blank part behind
        { root: document, rootMargin: `100000px 0px -${Math.round(share * 100)}% 0px` },
      );
      eye.observe(target);
      signal.addEventListener("abort", () => eye.disconnect());
    };

    watch(el, amount, () => {
      seen = true;
      play();
    });
    if (title && thread) {
      const fall = () => {
        if (open || el.dataset.fall) return;
        el.dataset.fall = "true";
        timer = window.setTimeout(arrive, SAFETY);
      };
      const above = el.previousElementSibling;
      let since = 0;
      const start = () => {
        if (open || el.dataset.fall) return;
        since ||= performance.now();
        // a visitor who keeps scrolling is not made to wait
        const low = thread.getBoundingClientRect().bottom > window.innerHeight * HURRY;
        if (above && low && performance.now() - since < PATIENCE && moving(above)) timer = window.setTimeout(start, 90);
        else fall();
      };
      el.addEventListener(
        "animationend",
        (event) => {
          if (event.animationName === "think-fall") el.dataset.hit = "true";
          // a case study draws its line and raises its name in one movement, so the landing is enough
          else if (event.animationName === "think-slide" || event.animationName === "case-fall") arrive();
        },
        { signal },
      );
      // the foot of the thread, where the dot lands, is on the screen
      const foot = new IntersectionObserver(
        ([entry]) => {
          if (entry.boundingClientRect.bottom > (entry.rootBounds?.bottom ?? 0)) return;
          foot.disconnect();
          start();
        },
        { root: document, rootMargin: `0px 0px -${START * 100}% 0px`, threshold: [0, 0.25, 0.5, 0.75, 0.9, 1] },
      );
      foot.observe(thread);
      signal.addEventListener("abort", () => foot.disconnect());
      // the end of the page: nothing below will scroll these any higher
      const end = document.querySelector("footer");
      if (end) watch(end, 0, start);
      // already at the top of the screen, its dot out of sight: never keep a visitor waiting there
      watch(title, 0.9, arrive);
    } else {
      // a part opens as soon as it shows; what plays by itself in it still waits for `amount`
      watch(el, Math.min(amount, NEAR), () => {
        near = true;
        if (section?.dataset.arrive !== "wait" && !timer) arrive();
      });
      section?.addEventListener(
        HIT,
        () => {
          const line = section.querySelector("[data-arrive-title]")!.getBoundingClientRect().bottom;
          const wait = AFTER_TITLE + Math.min(WAVE_MAX, Math.max(0, el.getBoundingClientRect().top - line) / WAVE);
          timer = window.setTimeout(() => {
            timer = 0;
            if (near) arrive();
          }, wait);
        },
        { signal },
      );
    }
    el.addEventListener("focusin", onFocus, { signal });
    window.addEventListener("beforeprint", arrive, { signal });
    window.addEventListener("resize", () => window.innerHeight > TALL && arrive(), { signal });
    return () => {
      stop.abort();
      window.clearTimeout(timer);
      delete el.dataset.arrive;
      delete el.dataset.fall;
      delete el.dataset.hit;
    };
  }, [ref, amount]);
}
