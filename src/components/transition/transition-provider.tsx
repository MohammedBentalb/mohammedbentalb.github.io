"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

import { sectionScrollY } from "@/lib/section-scroll";


/*
  Curtain (wipe) transition between pages: one burgundy panel.
  cover:  the panel slides up from the bottom and covers the page
  then:   the router navigates while the page is hidden
  reveal: the panel keeps going up and off the top
  Page entrance animations wait (html[data-transitioning]) until the curtain has fully left.

  A full page load can also arrive "covered": the inline script in layout.tsx sets
  html[data-curtain="cover"] when the previous page asked for it, and we reveal on mount.
*/

type Phase = "idle" | "cover" | "reveal";

const COVER_MS = 600;
const REVEAL_MS = 650;

type TransitionContextValue = {
  navigate: (href: string) => void;
};

const TransitionContext = createContext<TransitionContextValue | null>(null);

export function useTransitionNavigate() {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error("useTransitionNavigate must be used inside <TransitionProvider>");
  return ctx.navigate;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function TransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const pending = useRef<string | null>(null);

  const reveal = useCallback(async () => {
    // Arriving on a section link from another page: land on its content, not its padded top edge.
    if (window.location.hash) {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (target) window.scrollTo({ top: sectionScrollY(target), behavior: "instant" });
    }
    setPhase("reveal");
    await wait(REVEAL_MS + 60);
    setPhase("idle");
    delete document.documentElement.dataset.transitioning; // now the new page may animate in
  }, []);

  // Arriving on a fresh page load that the previous page covered.
  useEffect(() => {
    const html = document.documentElement;
    if (html.dataset.curtain !== "cover") return;
    // CSS holds the curtain over the page. Switch to the reveal phase first, and only then release
    // the hold, so the curtain leaves upwards from where it is instead of jumping back to the bottom.
    let release = 0;
    const id = requestAnimationFrame(() => {
      void reveal();
      release = window.setTimeout(() => delete html.dataset.curtain, 50);
    });
    return () => {
      cancelAnimationFrame(id);
      clearTimeout(release);
    };
  }, [reveal]);

  // A client-side navigation finished: the new path is rendered under the curtain.
  useEffect(() => {
    if (pending.current && pending.current === pathname) {
      pending.current = null;
      void reveal();
    }
  }, [pathname, reveal]);

  const navigate = useCallback(
    async (href: string) => {
      if (prefersReducedMotion()) {
        router.push(href);
        return;
      }
      document.documentElement.dataset.transitioning = "true";
      setPhase("cover");
      await wait(COVER_MS);
      const url = new URL(href, window.location.href);
      pending.current = url.pathname;
      router.push(href); // TRANSITION_GO (the static preview swaps this for a full page load)
      // If the router resolves to the same path (e.g. only a hash changed), reveal anyway.
      setTimeout(() => {
        if (pending.current) {
          pending.current = null;
          void reveal();
        }
      }, 1200);
    },
    [router, reveal],
  );

  return (
    <TransitionContext.Provider value={{ navigate }}>
      {children}
      <div aria-hidden="true" data-phase={phase} className="curtain" />
    </TransitionContext.Provider>
  );
}
