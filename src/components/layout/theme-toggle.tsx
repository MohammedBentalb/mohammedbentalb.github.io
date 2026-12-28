"use client";

import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";

// True only after hydration, so the icon never mismatches the server render.
function useMounted() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const isDark = mounted && resolvedTheme === "dark";

  function toggle() {
    const next = isDark ? "light" : "dark";
    // View transitions give a clean cross-fade where supported; plain switch elsewhere.
    if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTheme(next);
      return;
    }
    document.startViewTransition(() => setTheme(next));
  }

  return (
    <Button variant="ghost" size="icon" className="text-current hover:bg-current/10" onClick={toggle} aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}>
      {mounted ? isDark ? <Sun /> : <Moon /> : <span className="size-4" />}
    </Button>
  );
}
