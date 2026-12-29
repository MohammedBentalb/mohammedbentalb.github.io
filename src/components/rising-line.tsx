/** One line of a big title. It rises from under its own edge when the <Arrive> around it opens. */
export function RisingLine({ index = 0, className, children }: { index?: number; className?: string; children: React.ReactNode }) {
  return (
    <span className="rise-line" style={{ "--i": index } as React.CSSProperties}>
      <span className={className}>{children}</span>
    </span>
  );
}
