"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

/*
  Over the opening photo the bar is just type on the image. Once you scroll, the whole bar
  gathers into one floating island with a single paper background, so there is never a
  background inside a background.
*/
export function HeaderShell({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled}
      className={cn(
        "group/header fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled ? "text-ink" : "text-white",
      )}
    >
      <div className="header-bar mx-auto max-w-[1440px] border border-transparent transition-[max-width,margin,border-radius,background-color,border-color,box-shadow] duration-500 ease-[cubic-bezier(.22,1,.36,1)]">
        {children}
      </div>
    </header>
  );
}
