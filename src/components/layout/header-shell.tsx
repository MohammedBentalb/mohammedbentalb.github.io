"use client";

import { createContext, useCallback, useEffect, useState } from "react";

import { cn } from "@/lib/utils";

/** The phone menu tells the bar when it opens: the bar is then an island wherever the page is, so it can grow. */
export const MenuOpen = createContext<[boolean, (open: boolean) => void]>([false, () => {}]);

/*
  Over the opening photo the bar is just type on the image. Once you scroll, the whole bar
  gathers into one floating island with a single paper background, so there is never a
  background inside a background.
*/
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const [away, setAway] = useState(false);
  const [open, setOpen] = useState(false);
  const [island, setIsland] = useState(false);
  const scrolled = away || open || island;
  const setMenu = useCallback((next: boolean) => {
    if (next) setIsland(true);
    setOpen(next);
  }, []);

  // the island stays until the menu has folded back into it
  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => setIsland(false), 420);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    const onScroll = () => setAway(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled}
      data-menu={open || island}
      className={cn(
        "group/header fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled ? "text-ink" : "text-white",
      )}
    >
      {/* a tap beside the open menu only closes it, and never presses what lies underneath */}
      {(open || island) && <div aria-hidden className="fixed inset-0 -z-10 lg:hidden" />}
      <div className="header-bar mx-auto max-w-[min(1440px,100%)] border border-transparent transition-[max-width,margin,border-radius,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)]">
        <MenuOpen value={[open, setMenu]}>{children}</MenuOpen>
      </div>
    </header>
  );
}
