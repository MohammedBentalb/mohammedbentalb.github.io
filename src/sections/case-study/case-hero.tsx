"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { m, useScroll, useTransform } from "motion/react";

import Link from "@/components/transition/transition-link";
import { ArrowRight } from "@/components/brand-mark";
import type { Project } from "@/content/projects";
import { cameFrom } from "@/components/providers/route-memory";

/*
  The opening of a case-study page: one photo edge to edge, the project name set very
  large over its dark lower part, and the short version of the story beside it.
  The photo drifts slower than the page and the text lifts away as you scroll.
*/
/** Fits the name on one line: long names get smaller, short ones stop at 13rem. */
function titleSize(title: string) {
  return `min(13rem, calc((100vw - 5rem) / ${(title.length * 0.8).toFixed(2)}))`;
}

/** `dark` paints behind the rounded corners when the section below is dark too. */
export function CaseHero({ project, dark = false }: { project: Project; dark?: boolean }) {
  const ref = useRef<HTMLElement>(null);
  // Back leads where the visitor came from: the home page's selected work, or (by default) all projects.
  const [back, setBack] = useState({ href: "/projects", label: "All projects" });
  useEffect(() => {
    const from = cameFrom();
    const fromHome = from === "/" || from === "" || from?.endsWith("/index.html");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- read once from sessionStorage after hydration
    if (fromHome) setBack({ href: "/#work", label: "Selected work" });
  }, []);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "16%"]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "-20%"]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  return (
    <section ref={ref} aria-labelledby="case-title" data-hero="photo" className={dark ? "bg-[#0a0708]" : undefined}>
      <div className="relative isolate flex min-h-[max(36rem,92svh)] flex-col overflow-hidden rounded-b-[2rem] bg-[#140709] text-[#f6efe6]">
        <m.div style={{ y: bgY }} className="absolute inset-0 -z-20 scale-[1.08]">
          <Image
            src={project.hero.src}
            alt={project.hero.alt}
            fill
            priority
            quality={92}
            sizes="100vw"
            style={{ objectPosition: project.hero.position }}
            className="object-cover"
          />
        </m.div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-black/50 to-transparent" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[70%] bg-gradient-to-t from-[#140709] via-[#140709]/70 to-transparent"
        />

        <m.div style={{ y: copyY, opacity: copyOpacity }} className="mt-auto px-5 pb-8 md:px-10 md:pb-12">
          <p className="hero-line text-sm text-white/70">
            <Link href={back.href} className="underline decoration-white/30 underline-offset-4 hover:text-white hover:decoration-white">
              {back.label}
            </Link>
            <span aria-hidden="true"> / </span>
            {project.kind}, {project.year}
          </p>

          <h1
            id="case-title"
            className="hero-line mt-4 whitespace-nowrap font-display uppercase leading-[0.86] [animation-delay:0.08s]"
            style={{ fontSize: titleSize(project.title) }}
          >
            {project.title}
          </h1>

          <div className="hero-line mt-8 grid gap-6 border-t border-white/20 pt-6 [animation-delay:0.18s] md:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] md:items-start [&>*]:min-w-0">
            <p className="flex items-center gap-3 font-display text-xl uppercase md:text-2xl">
              <ArrowRight className="size-5 text-[#f0b04a]" />
              {project.tagline}
            </p>
            <div>
              <p className="leading-relaxed text-white/85">{project.summary}</p>
              <ul className="mt-5 flex flex-wrap gap-2">
                {project.repos.slice(0, 2).map((repo) => (
                  <li key={repo.href}>
                    <a
                      href={repo.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex h-10 items-center rounded-full border border-white/25 bg-white/10 px-4 text-sm backdrop-blur-md transition-colors hover:border-white/60 hover:bg-white/20"
                    >
                      {repo.label} on GitHub
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </m.div>
      </div>
    </section>
  );
}
