"use client";

import Image from "next/image";
import Link from "@/components/transition/transition-link";
import { useEffect, useRef, useState } from "react";
import { m, useScroll, useTransform, type MotionValue } from "motion/react";

import { ArrowRight } from "@/components/brand-mark";
import { GlowFrame, TryHint } from "@/components/interactive-hint";
import { projects, type Project } from "@/content/projects";
import { archive, archiveGroups } from "@/content/archive";
import { cn } from "@/lib/utils";

// Staggered heights and drift speeds, as in the reference: short, tall, short, tall.
const layout = [
  { height: "lg:h-[30rem]", offset: "lg:mt-16", drift: 40 },
  { height: "lg:h-[36rem]", offset: "lg:mt-0", drift: -30 },
  { height: "lg:h-[30rem]", offset: "lg:mt-24", drift: 55 },
  { height: "lg:h-[34rem]", offset: "lg:mt-4", drift: -20 },
];

function Card({ project, index, progress, drifting }: { project: Project; index: number; progress: MotionValue<number>; drifting: boolean }) {
  const { height, offset, drift } = layout[index % layout.length];
  const y = useTransform(progress, [0, 1], [drift, -drift]);

  return (
    <m.li style={drifting ? { y } : undefined} className={cn("min-w-0", offset)}>
      <Link
        href={`/work/${project.slug}`}
        className={cn("group relative block h-[26rem] overflow-hidden rounded-2xl bg-paper-2", height)}
      >
        <Image
          src={project.cover.src}
          alt={project.cover.alt}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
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
  // The staggered drift only makes sense in the four-column row (from 1024 px); on phones and tablets the cards sit evenly.
  const [drifting, setDrifting] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setDrifting(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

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

        <ul className="mt-16 grid gap-4 sm:grid-cols-2 md:mt-20 lg:grid-cols-4">
          {projects.map((p, i) => (
            <Card key={p.slug} project={p} index={i} progress={scrollYProgress} drifting={drifting} />
          ))}
        </ul>

        {/* A quiet continuation, like "more inside" at the foot of a magazine spread. */}
        <Link
          href="/projects"
          className="archive-more group mt-16 grid gap-6 border-t border-line pt-8 md:mt-28 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:gap-12 md:pt-10"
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
            <TryHint arrow="down-right" className="mb-2 md:mr-6">
              the rest of my work is in here
            </TryHint>
            <div className="inline-flex items-center gap-4 whitespace-nowrap">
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
