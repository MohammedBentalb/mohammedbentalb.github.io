"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const KEY = "came-from";

/** Remembers the page a visitor was on before this one, so "back" links can lead there. */
export function RouteMemory() {
  const pathname = usePathname();
  useEffect(() => {
    try {
      const current = sessionStorage.getItem(`${KEY}:current`);
      if (current && current !== pathname) sessionStorage.setItem(KEY, current);
      sessionStorage.setItem(`${KEY}:current`, pathname);
    } catch {}
  }, [pathname]);
  return null;
}

/** The page visited before the current one, if any. */
export function cameFrom(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}
