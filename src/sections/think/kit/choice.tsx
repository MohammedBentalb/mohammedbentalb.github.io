"use client";

import { cn } from "@/lib/utils";

import "./kit.css";

/** Two or three choices in one pill; the ink slides under the chosen one. Plain buttons: Tab moves, Enter presses, arrows stay free to scroll. */
export function Choice<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
}) {
  const index = options.findIndex((o) => o.value === value);
  return (
    <div role="group" aria-label={label} className={cn("think-choice", className)} style={{ "--n": options.length, "--i": index } as React.CSSProperties}>
      <span aria-hidden="true" className="think-choice-ink" />
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => o.value !== value && onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
