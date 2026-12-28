"use client";

import { useEffect } from "react";
import { useLenis } from "lenis/react";

/** One press of an arrow key, in pixels: about what a browser scrolls by itself. */
const LINE = 90;

/*
  One rule for the keyboard on the whole site: arrows scroll, Tab goes from one thing to press to the next,
  Enter presses it. Buttons and links already work this way. Sliders do not, so here the up and down arrows
  leave a focused slider alone and scroll the page, and Enter moves it one step on (data-press), back to
  the start after the end. Left and right still move it, for fine control.
*/
export function KeyboardRules() {
  const lenis = useLenis();
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const slider = event.target;
      if (!(slider instanceof HTMLInputElement) || slider.type !== "range") return;
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        const by = event.key === "ArrowDown" ? LINE : -LINE;
        if (lenis) lenis.scrollTo(lenis.targetScroll + by);
        else window.scrollBy({ top: by });
      } else if (event.key === "Enter" && slider.dataset.press) {
        event.preventDefault();
        const [min, max, now] = [Number(slider.min), Number(slider.max), Number(slider.value)];
        const next = now >= max ? min : Math.min(max, now + Number(slider.dataset.press));
        // through the native setter, so React hears the change like any other
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(slider, String(next));
        slider.dispatchEvent(new Event("input", { bubbles: true }));
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [lenis]);
  return null;
}
