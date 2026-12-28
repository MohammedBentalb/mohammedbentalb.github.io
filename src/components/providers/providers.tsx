"use client";

import { ThemeProvider } from "next-themes";
import { ReactLenis } from "lenis/react";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";

import { TransitionProvider } from "@/components/transition/transition-provider";
import { KeyboardRules } from "@/components/providers/keyboard-rules";
import { RouteMemory } from "@/components/providers/route-memory";

// Everything client-side that wraps the whole app lives here, so layout.tsx stays a server component.
// LazyMotion + `m` components ship only the animation features this site uses.
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange={false}>
      <LazyMotion features={domAnimation} strict>
        {/* reducedMotion="user" makes every animation respect the OS setting */}
        <MotionConfig reducedMotion="user">
          <ReactLenis root options={{ lerp: 0.11, wheelMultiplier: 1 }}>
            <TransitionProvider>
              <RouteMemory />
              <KeyboardRules />
              {children}
            </TransitionProvider>
          </ReactLenis>
        </MotionConfig>
      </LazyMotion>
    </ThemeProvider>
  );
}
