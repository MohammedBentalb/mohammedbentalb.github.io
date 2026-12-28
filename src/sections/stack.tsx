import { ToolChip } from "@/components/tool-chip";
import { sides, type Side } from "@/content/stack";

function Half({ side }: { side: Side }) {
  const count = side.rows.reduce((n, r) => n + r.tools.length, 0);
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-display text-2xl uppercase leading-none md:text-3xl">{side.title}</h3>
        <span className="text-sm tabular-nums text-ink-soft">{count} tools</span>
      </div>
      <p className="mt-3 max-w-[40ch] text-ink-soft">{side.line}</p>
      <dl className="mt-8 border-t border-line">
        {side.rows.map((row) => (
          <div key={row.label} className="grid gap-3 border-b border-line py-4 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-6">
            <dt className="pt-1 text-sm text-ink-soft">{row.label}</dt>
            <dd>
              <ul className="flex flex-wrap gap-1.5">
                {row.tools.map((tool) => (
                  <ToolChip key={tool.name} tool={tool} />
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Stack() {
  return (
    <section id="stack" aria-labelledby="stack-title" className="mx-auto max-w-[1440px] scroll-mt-16 px-5 py-24 md:px-10 md:py-32">
      <div data-anchor className="grid gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-end">
        <h2 id="stack-title" className="font-display text-[10vw] uppercase leading-[0.95] md:text-[min(4.6vw,4.6rem)]">
          What I build with
        </h2>
        <p className="max-w-[44ch] text-lg leading-relaxed text-ink-soft">
          I work on both sides of the line: the systems people use, and the models that run inside them.
        </p>
      </div>

      <div className="relative mt-14 grid gap-16 lg:grid-cols-2 lg:gap-24">
        {/* the line between the two halves, with the site's oxblood dot where they meet */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-line lg:block">
          <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
        </div>
        {sides.map((side) => (
          <Half key={side.id} side={side} />
        ))}
      </div>
    </section>
  );
}
