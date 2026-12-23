"use client";

import Image from "next/image";
import Link from "@/components/transition/transition-link";
import { useRef } from "react";
import { m, useScroll, useTransform, type MotionValue } from "motion/react";

import { ArrowRight } from "@/components/brand-mark";
import { projects, type Project } from "@/content/projects";
import { archive } from "@/content/archive";
import { cn } from "@/lib/utils";

// Staggered heights and drift speeds, as in the reference: short, tall, short, tall.
const layout = [
  { height: "md:h-[30rem]", offset: "md:mt-16", drift: 40 },
  { height: "md:h-[36rem]", offset: "md:mt-0", drift: -30 },
  { height: "md:h-[30rem]", offset: "md:mt-24", drift: 55 },
  { height: "md:h-[34rem]", offset: "md:mt-4", drift: -20 },
];

function Card({ project, index, progress }: { project: Project; index: number; progress: MotionValue<number> }) {
  const { height, offset, drift } = layout[index % layout.length];
  const y = useTransform(progress, [0, 1], [drift, -drift]);

  return (
    <m.li style={{ y }} className={cn("min-w-0", offset)}>
      <Link
        href={`/work/${project.slug}`}
        className={cn("group relative block h-[26rem] overflow-hidden rounded-2xl bg-paper-2", height)}
      >
        <Image
          src={project.cover.src}
          alt={project.cover.alt}
          fill
          sizes="(min-width: 768px) 25vw, 100vw"
          className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
        />
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent p-5 pt-24 text-white">
          <span className="block font-display text-lg uppercase leading-tight">{project.title} &mdash;</span>
          <span className="block text-white/85">{project.tagline}</span>
          <span className="mt-4 flex h-9 w-12 items-center justify-center rounded-full border border-[#f1ece4]/70 text-[#f1ece4] transition-colors duration-300 group-hover:border-[#8e2433] group-hover:bg-[#8e2433]">
            <ArrowRight />
          </span>
        </span>
      </Link>
    </m.li>
  );
}

export function WorkCards() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });

  return (
    <section ref={ref} id="work" aria-labelledby="work-title" className="scroll-mt-16 overflow-hidden py-24 md:py-36">
      <div className="mx-auto max-w-[1440px] px-5 md:px-10">
        <p className="text-sm text-ink-soft">Selected work, 2025 to 2026</p>
        <div className="mt-6 grid gap-8 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:items-end [&>*]:min-w-0">
          <h2 id="work-title" className="font-display text-[10vw] uppercase leading-[0.95] md:text-[min(4.6vw,4.6rem)]">
            Engineered
            <span className="flex items-center gap-[0.25em]">
              <ArrowRight className="size-[0.8em] text-accent" />
              end to end
            </span>
          </h2>
          <p className="max-w-[40ch] text-lg leading-relaxed text-ink md:text-xl">
            From the gateway to the model registry, each project is built and shipped whole. Open one to see it run.
          </p>
        </div>

        <ul className="mt-16 grid gap-4 sm:grid-cols-2 md:mt-20 md:grid-cols-4">
          {projects.map((p, i) => (
            <Card key={p.slug} project={p} index={i} progress={scrollYProgress} />
          ))}
        </ul>

        <Link
          href="/projects"
          className="archive-panel group relative isolate mt-16 block overflow-hidden rounded-2xl bg-ink text-paper md:mt-28"
        >
          <span aria-hidden className="archive-glow pointer-events-none absolute -right-[10%] -top-1/2 -z-10 aspect-square w-[70%] rounded-full" />
          <span className="grid gap-8 p-6 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-12 md:p-10">
            <span className="min-w-0">
              <span className="block text-sm text-paper/60">
                The full index
              </span>
              <span className="mt-3 block font-display text-[9vw] uppercase leading-[0.95] md:text-[min(4.2vw,4.2rem)]">
                All {projects.length + archive.length} projects
              </span>
              <span
                aria-hidden
                className="mt-6 flex flex-wrap gap-2 transition-transform duration-700 ease-out group-hover:translate-x-2"
              >
                {archive.slice(0, 8).map((p) => (
                  <span
                    key={p.name}
                    className="rounded-full border border-paper/20 px-3 py-1 text-sm text-paper/75 transition-colors duration-500 group-hover:border-paper/40 group-hover:text-paper"
                  >
                    {p.name}
                  </span>
                ))}
                <span className="px-1 py-1 text-sm text-paper/50">
                  and {archive.length - 8} more
                </span>
              </span>
            </span>
            <span className="flex size-16 items-center justify-center justify-self-start rounded-full border border-paper/30 transition-[transform,border-color,background-color] duration-500 group-hover:-rotate-45 group-hover:border-accent group-hover:bg-accent group-hover:text-[#f1ece4] md:size-24 md:justify-self-end">
              <ArrowRight className="size-6 md:size-8" />
            </span>
          </span>
        </Link>
      </div>
    </section>
  );
}
