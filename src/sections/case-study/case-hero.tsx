"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { m, useScroll, useTransform } from "motion/react";

import Link from "@/components/transition/transition-link";
import { ArrowRight } from "@/components/brand-mark";
import type { Project } from "@/content/projects";
import { cameFrom } from "@/components/providers/route-memory";

/*
  The opening of a case-study page: one photo edge to edge with the project name set very
  large over it, and a tab of the page's own paper cut into its lower right corner for the
  short version of the story. The photo drifts slower than the page and the name lifts away
  as you scroll; the tab is part of the page and stays put.
*/
export function CaseHero({ project }: { project: Project }) {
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
    <section ref={ref} aria-labelledby="case-title" data-hero="photo">
      <div className="case-hero">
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
        <div aria-hidden="true" className="case-hero-shade" />

        <m.div style={{ y: copyY, opacity: copyOpacity }} className="case-hero-copy">
          <p className="hero-line relative z-10 text-sm text-white/90 [text-shadow:0_1px_10px_rgb(0_0_0/0.7)]">
            <Link href={back.href} className="underline decoration-white/40 underline-offset-4 hover:text-white hover:decoration-white">
              {back.label}
            </Link>
            <span aria-hidden="true"> / </span>
            {project.kind}, {project.year}
          </p>
          {/* --n fits the name on one line: long names get smaller, short ones stop at 13rem. */}
          <h1
            id="case-title"
            className="case-hero-title hero-line whitespace-nowrap font-display uppercase leading-[0.86] [animation-delay:0.08s]"
            style={{ "--n": (project.title.length * 0.8).toFixed(2) } as CSSProperties}
          >
            {project.title}
          </h1>
          <div className="case-hero-tagline">
            <p className="hero-line flex items-center gap-3 font-display text-xl uppercase [animation-delay:0.18s] md:text-2xl">
              <ArrowRight className="size-5 text-[#f0b04a]" />
              {project.tagline}
            </p>
          </div>
        </m.div>

        <div className="case-hero-tab">
          <p className="leading-relaxed">{project.summary}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {project.repos.slice(0, 2).map((repo) => (
              <li key={repo.href}>
                <a href={repo.href} target="_blank" rel="noreferrer" className="case-hero-repo">
                  {repo.label} on GitHub
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
