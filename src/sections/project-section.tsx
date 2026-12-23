import Link from "@/components/transition/transition-link";

import { ArrowRight } from "@/components/brand-mark";
import { cn } from "@/lib/utils";
import type { Project } from "@/content/projects";

type ProjectSectionProps = {
  project: Project;
  /** The interactive piece for this project. */
  children: React.ReactNode;
  /** How many engineering decisions to show. The home page shows none: they belong to the case study. */
  decisions?: number;
  /** Forces a theme for this section only, e.g. NeuroVision is always dark. */
  tone?: "default" | "dark";
  /** Hide the "read the case study" link when already on it. */
  showCaseLink?: boolean;
  /** False on a case-study page, where the hero already shows the title and summary. */
  showIntro?: boolean;
  /** Position in the home page's run of case studies, shown in the kicker. */
  order?: { index: number; total: number };
};

export function ProjectSection({ project, children, decisions = 0, tone = "default", showCaseLink = true, showIntro = true, order }: ProjectSectionProps) {
  const headingId = `${project.slug}-title`;
  return (
    <section
      id={project.slug}
      aria-labelledby={showIntro ? headingId : undefined}
      aria-label={showIntro ? undefined : `${project.title} demo`}
      className={cn("scroll-mt-16 bg-paper text-ink", tone === "dark" && "dark bg-[#0a0708]")}
    >
      <div className={cn("mx-auto max-w-[1440px] px-5 py-24 md:px-10 md:py-32", !showIntro && "pt-10 md:pt-14")}>
        {showIntro && (
          <>
        <p className="text-sm text-ink-soft">
          {order && (
            <span className="mr-3 text-accent">
              Case study {order.index} of {order.total}
            </span>
          )}
          {project.kind}, {project.year}
        </p>
        <header className="mt-6 grid gap-8 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:items-end [&>*]:min-w-0">
          <h2 id={headingId} className="font-display text-[10vw] uppercase leading-[0.92] md:text-[min(6vw,6rem)]">
            {project.title}
            <span className="flex items-center gap-[0.25em] text-[0.42em] leading-tight">
              <ArrowRight className="size-[0.9em] text-accent" />
              {project.tagline}
            </span>
          </h2>
          <div>
            <p className="max-w-[44ch] text-lg leading-relaxed">{project.summary}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {showCaseLink && (
                <Link
                  href={`/work/${project.slug}`}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-ink px-4 text-sm font-medium text-paper transition-colors hover:bg-accent hover:text-accent-ink"
                >
                  Read the case study
                  <ArrowRight />
                </Link>
              )}
              {project.repos.slice(0, 2).map((repo) => (
                <a
                  key={repo.href}
                  href={repo.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-10 items-center rounded-full border border-ink/20 px-4 text-sm transition-colors hover:border-ink"
                >
                  {repo.label} on GitHub
                </a>
              ))}
            </div>
          </div>
        </header>
          </>
        )}

        <ul className={cn("flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-5 text-sm text-ink-soft", showIntro && "mt-10")} aria-label="Stack">
          {project.stack.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <div className="mt-12 md:mt-16">{children}</div>

        {decisions > 0 && (
          <dl className="mt-16 grid gap-4 md:mt-20 md:grid-cols-2">
            {project.decisions.slice(0, decisions).map((d) => (
              <div key={d.title} className="rounded-2xl bg-paper-2 p-6 md:p-8">
                <dt className="font-display text-xl uppercase leading-tight md:text-2xl">{d.title}</dt>
                <dd className="mt-3 max-w-[58ch] leading-relaxed text-ink-soft">{d.body}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </section>
  );
}
