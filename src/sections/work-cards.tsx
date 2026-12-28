import Link from "@/components/transition/transition-link";

import { ArrowRight } from "@/components/brand-mark";
import { GlowFrame, TryHint } from "@/components/interactive-hint";
import { projects } from "@/content/projects";
import { archive, archiveGroups } from "@/content/archive";
import { WorkMosaic } from "@/sections/work-mosaic";

export function WorkCards() {
  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-16 overflow-hidden py-24 md:py-36">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <WorkMosaic>
          <p className="text-sm text-ink-soft">Selected work, 2025 to 2026</p>
          <h2 id="work-title" className="mosaic-heading font-display uppercase">
            Engineered
            <span className="flex items-center gap-[0.25em]">
              <ArrowRight className="size-[0.8em] text-accent" />
              end to end
            </span>
          </h2>
          <p className="mosaic-lead">
            From the gateway to the model registry, each project is built and shipped whole. Open one to see it run.
          </p>
        </WorkMosaic>

        {/* A quiet continuation, like "more inside" at the foot of a magazine spread. */}
        <Link
          href="/projects"
          className="archive-more group mt-14 grid gap-6 border-t border-line pt-8 md:mt-20 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-12 md:pt-10"
        >
          <span className="min-w-0">
            <span className="block text-sm text-ink-soft">
              {archive.length} more projects beyond these four
            </span>
            <span className="mt-3 block max-w-[30ch] text-[clamp(1.5rem,3.2vw,2.6rem)] leading-[1.15] tracking-[-0.02em]">
              From a shell written in C to models promoted in MLflow, everything I would still open today.
            </span>
            <span className="mt-5 block text-sm text-ink-soft">
              {archiveGroups.map((g) => g.label).join(", ")}
            </span>
          </span>
          <div className="flex flex-col items-start justify-self-start md:items-end md:justify-self-end">
            <TryHint arrow="down-right" mobileArrow="down-left" className="mb-2 md:mr-3">
              the rest of my work is in here
            </TryHint>
            {/* on phones the circle comes first, right under the arrow */}
            <div className="inline-flex flex-row-reverse items-center gap-4 whitespace-nowrap md:flex-row">
              <span className="archive-more-label relative text-base font-medium">See all {projects.length + archive.length} projects</span>
              <GlowFrame className="[--glow-radius:9999px]">
                <span className="flex size-12 items-center justify-center rounded-full bg-paper transition-[background-color,color] duration-500 group-hover:bg-[#8e2433] group-hover:text-[#f1ece4]">
                  <ArrowRight className="transition-transform duration-500 group-hover:translate-x-0.5" />
                </span>
              </GlowFrame>
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}
