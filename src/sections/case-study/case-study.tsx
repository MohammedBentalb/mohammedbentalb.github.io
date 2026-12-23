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
      {/* What it is for, then what was made: the same two columns as the other project pages. */}
      <section
        aria-labelledby="problem-title"
        className="mx-auto grid max-w-[1440px] gap-10 px-5 pb-4 pt-16 md:grid-cols-2 md:gap-16 md:px-10 md:pt-24"
      >
        <div>
          <h2 id="problem-title" className="border-t border-line pt-5 font-display text-2xl uppercase">
            The problem
          </h2>
          <div className="mt-4 space-y-4">
            {study.problem.map((paragraph) => (
              <p key={paragraph} className="max-w-[58ch] text-lg leading-relaxed">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
        <div>
          <h2 className="border-t border-line pt-5 font-display text-2xl uppercase">What I built</h2>
          <ul className="mt-4 space-y-3">
            {project.built.map((item) => (
              <li key={item} className="max-w-[60ch] leading-relaxed text-ink-soft">
                {item}
              </li>
            ))}
          </ul>
          <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {project.repos.map((repo) => (
              <li key={repo.href}>
                <a
                  href={repo.href}
                  target="_blank"
                  rel="noreferrer"
                  className="underline decoration-ink/25 underline-offset-4 hover:decoration-ink"
                >
                  {repo.label} on GitHub
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-5 pt-14 md:px-10">
        <ul className="flex flex-wrap gap-x-5 gap-y-1 border-t border-line pt-6 text-sm text-ink-soft" aria-label="Stack">
          {project.stack.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <section aria-labelledby="layers-title" className="mx-auto max-w-[1440px] px-5 pb-20 pt-14 md:px-10 md:pb-28">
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

      <section aria-labelledby="lessons-title" className="bg-ink text-paper dark:bg-[#24141a] dark:text-ink">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-20 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-16 md:px-10 md:py-28">
          <div>
            <SectionTitle id="lessons-title">Where I&apos;d take it next</SectionTitle>
            <p className="mt-4 max-w-[36ch] text-paper/70 dark:text-ink/70">It works end to end today. These are the upgrades I would make for a production rollout.</p>
          </div>
          <ul className="divide-y divide-paper/15 border-y border-paper/15 dark:divide-ink/12 dark:border-ink/12">
            {study.lessons.map((lesson) => (
              <li key={lesson.title} className="py-8">
                <h3 className="font-display text-xl uppercase leading-tight md:text-2xl">{lesson.title}</h3>
                <p className="mt-3 max-w-[60ch] leading-relaxed text-paper/75 dark:text-ink/75">{lesson.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

    </>
  );
}
