import type { Tool } from "@/content/stack";

/** A tool as a small pill: its logo in the site's oxblood, then its name. */
export function ToolChip({ tool }: { tool: Tool }) {
  return (
    <li className="tool-chip inline-flex items-center gap-2 rounded-full border border-ink/15 py-1 pl-2.5 pr-3 text-sm">
      {tool.path ? (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="tool-logo size-3.5 shrink-0">
          <path d={tool.path} fill="currentColor" />
        </svg>
      ) : tool.mark ? (
        <span aria-hidden="true" className="tool-logo font-display text-[0.7rem] leading-none">
          {tool.mark}
        </span>
      ) : (
        <span aria-hidden="true" className="tool-logo size-1.5 shrink-0 rounded-full bg-current" />
      )}
      {tool.name}
    </li>
  );
}
