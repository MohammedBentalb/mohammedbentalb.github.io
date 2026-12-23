import type { CaseStudy as CaseStudyContent } from "@/content/case-studies";
import type { Project } from "@/content/projects";
import { CodeExcerpt } from "@/sections/case-study/code-excerpt";
import { LayerAccordion } from "@/sections/case-study/layer-accordion";

type Props = { project: Project; study: CaseStudyContent };

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="font-display text-[9vw] uppercase leading-[0.95] md:text-[min(4.6vw,4.6rem)]">
      {children}
    </h2>
  );
}

// The long version of a project: everything the home page leaves out.
export function CaseStudy({ project, study }: Props) {
  return (
    <>
      <div className="mx-auto max-w-[1440px] px-5 py-10 md:px-10">
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-soft" aria-label="Stack">
          {project.stack.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      {/* The problem, set large: it is the reason the rest exists. */}
      <section aria-labelledby="problem-title" className="bg-paper-2">
        <div className="mx-auto grid max-w-[1440px] gap-8 px-5 py-20 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-16 md:px-10 md:py-28">
          <SectionTitle id="problem-title">The problem</SectionTitle>
          <div className="space-y-6">
            {study.problem.map((paragraph) => (
              <p key={paragraph} className="max-w-[56ch] text-lg leading-relaxed md:text-xl">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="layers-title" className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
        <SectionTitle id="layers-title">How it&apos;s built</SectionTitle>
        <p className="mt-4 max-w-[52ch] text-lg text-ink-soft">Four layers, one at a time. Open a card to see how that part works.</p>
        <div className="mt-10">
          <LayerAccordion layers={study.layers} />
        </div>
      </section>

      <section aria-labelledby="decisions-title" className="border-t border-line">
        <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
          <SectionTitle id="decisions-title">The decisions</SectionTitle>
          <div className="mt-12 divide-y divide-line border-y border-line">
            {study.decisions.map((d) => (
              <article key={d.title} className="grid gap-8 py-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 [&>*]:min-w-0">
                <div>
                  <h3 className="font-display text-2xl uppercase leading-tight md:text-3xl">{d.title}</h3>
                  <dl className="mt-6 space-y-5">
                    <div>
                      <dt className="text-sm font-medium text-accent">What I chose</dt>
                      <dd className="mt-1 max-w-[52ch] leading-relaxed">{d.chose}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-ink-soft">Instead of</dt>
                      <dd className="mt-1 max-w-[52ch] leading-relaxed text-ink-soft">{d.over}</dd>
                    </div>
                    <div>
                      <dt className="text-sm font-medium text-ink-soft">What it costs</dt>
                      <dd className="mt-1 max-w-[52ch] leading-relaxed text-ink-soft">{d.cost}</dd>
                    </div>
                  </dl>
                </div>
                {d.code && <CodeExcerpt excerpt={d.code} />}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="lessons-title" className="bg-ink text-paper">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-20 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-16 md:px-10 md:py-28">
          <div>
            <SectionTitle id="lessons-title">What I&apos;d change</SectionTitle>
            <p className="mt-4 max-w-[36ch] text-paper/70">The weak spots I know about, and what fixing them looks like.</p>
          </div>
          <ul className="divide-y divide-paper/15 border-y border-paper/15">
            {study.lessons.map((lesson) => (
              <li key={lesson.title} className="py-8">
                <h3 className="font-display text-xl uppercase leading-tight md:text-2xl">{lesson.title}</h3>
                <p className="mt-3 max-w-[60ch] leading-relaxed text-paper/75">{lesson.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label="Source code" className="mx-auto max-w-[1440px] px-5 py-16 md:px-10">
        <p className="text-sm text-ink-soft">The code</p>
        <ul className="mt-4 flex flex-wrap gap-2">
          {project.repos.map((repo) => (
            <li key={repo.href}>
              <a
                href={repo.href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-10 items-center rounded-full border border-ink/20 px-4 text-sm transition-colors hover:border-ink"
              >
                {repo.label} on GitHub
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
