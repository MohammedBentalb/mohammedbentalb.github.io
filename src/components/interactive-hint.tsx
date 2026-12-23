import { cn } from "@/lib/utils";

/*
  Two small signals that say "this part is interactive":
  - GlowFrame: a slowly rotating gradient border around the control.
  - TryHint: a hand-written note with a curved arrow pointing at it.
  Both stay on for good, even after the control has been used.
*/

type GlowFrameProps = {
  done?: boolean;
  className?: string;
  children: React.ReactNode;
};

export function GlowFrame({ done = false, className, children }: GlowFrameProps) {
  return (
    <div data-done={done} className={cn("glow-frame", className)}>
      {children}
    </div>
  );
}

type TryHintProps = {
  children: React.ReactNode;
  done?: boolean;
  /** Which way the arrow curls: down to the left, or down to the right. */
  arrow?: "down-left" | "down-right";
  /** From lg up, sit just above the control without taking space, so it lines up with its neighbours (needs a `relative` parent). Below lg it sits in the flow, so it never covers other text. */
  floating?: boolean;
  className?: string;
};

export function TryHint({ children, done = false, arrow = "down-left", floating = false, className }: TryHintProps) {
  return (
    <p
      aria-hidden="true"
      data-done={done}
      className={cn("try-hint", floating && "mb-2 lg:pointer-events-none lg:absolute lg:bottom-full lg:left-2 lg:mb-3 lg:whitespace-nowrap", className)}
    >
      {arrow === "down-left" && <HintArrow className="-scale-x-100" />}
      <span>{children}</span>
      {arrow === "down-right" && <HintArrow />}
    </p>
  );
}

function HintArrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 40" className={cn("try-hint-arrow", className)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path className="try-hint-stroke" d="M4 6c14-2 30 4 34 26" />
      <path className="try-hint-stroke" d="M31 26l7 7 4-9" />
    </svg>
  );
}
