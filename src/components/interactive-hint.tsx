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
  /** Which way the arrow curls: down to the left, down to the right, or straight back to the control on its left. */
  arrow?: "down-left" | "down-right" | "left";
  /** A different direction below md, for when the control sits elsewhere on phones. */
  mobileArrow?: "down-left" | "down-right";
  /** From this size up the control sits to the right of the note, so the arrow points sideways into it. */
  beside?: "sm" | "lg";
  /** From lg up, sit just above the control without taking space, so it lines up with its neighbours (needs a `relative` parent). Below lg it sits in the flow, so it never covers other text. */
  floating?: boolean;
  className?: string;
};

export function TryHint({ children, done = false, arrow = "down-left", mobileArrow, beside, floating = false, className }: TryHintProps) {
  // with a phone-only direction, each arrow shows only at its own screen size
  const small = mobileArrow ?? arrow;
  const shows = (dir: "down-left" | "down-right") =>
    small === dir && arrow === dir ? "" : small === dir ? "md:hidden" : arrow === dir ? "max-md:hidden" : "hidden";
  return (
    <p
      aria-hidden="true"
      data-done={done}
      className={cn("try-hint", floating && "mb-2 lg:pointer-events-none lg:absolute lg:bottom-full lg:left-2 lg:mb-3 lg:whitespace-nowrap", className)}
    >
      {arrow === "left" && <LeftArrow />}
      {(small === "down-left" || arrow === "down-left") && <HintArrow className={cn("-scale-x-100", shows("down-left"))} />}
      <span>{children}</span>
      {(small === "down-right" || arrow === "down-right") && <HintArrow className={cn(shows("down-right"), beside === "sm" && "sm:hidden", beside === "lg" && "lg:hidden")} />}
      {beside && <SideArrow className={beside === "sm" ? "max-sm:hidden" : "max-lg:hidden"} />}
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

/** Leaves the last letter and lands level with the middle of the control next to it. */
function SideArrow({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 56 32" className={cn("try-hint-arrow try-hint-arrow-side", className)} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path className="try-hint-stroke" d="M4 12C17 3 36 6 50 24" />
      <path className="try-hint-stroke" d="M39 21.6L50 24L51.5 13" />
    </svg>
  );
}

/** Leaves the first letter, dips, and comes up level with the middle of the control on its left. */
function LeftArrow() {
  return (
    <svg viewBox="0 0 56 32" className="try-hint-arrow try-hint-arrow-left" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path className="try-hint-stroke" d="M52 13C42 25 22 27 5 15" />
      <path className="try-hint-stroke" d="M17.5 13.2L5 15L9.6 26.4" />
    </svg>
  );
}
