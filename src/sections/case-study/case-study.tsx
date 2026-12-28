import type { CaseStudy as CaseStudyContent } from "@/content/case-studies";
import { CodeExcerpt } from "@/sections/case-study/code-excerpt";
import { LayerAccordion } from "@/sections/case-study/layer-accordion";

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="font-display text-[9vw] uppercase leading-[0.95] md:text-[min(4.6vw,4.6rem)]">
      {children}
    </h2>
  );
}

// The long version of a project: everything the home page leaves out.
export function CaseStudy({ study }: { study: CaseStudyContent }) {
  return (
    <>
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

      <section aria-labelledby="lessons-title" className="border-t border-line">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 py-20 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-16 md:px-10 md:py-28">
          <div>
            <SectionTitle id="lessons-title">Where I&apos;d take it next</SectionTitle>
            <p className="mt-4 max-w-[36ch] text-lg text-ink-soft">It works end to end today. These are the upgrades I would make for a production rollout.</p>
          </div>
          {/* a list still to do: every box is open, drawn by hand */}
          <ul className="divide-y divide-line border-y border-line">
            {study.lessons.map((lesson) => (
              <li key={lesson.title} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-4 py-7 md:gap-6">
                <svg viewBox="0 0 28 28" aria-hidden="true" className="mt-0.5 w-7 overflow-visible text-accent" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4.5 5.5C11 4.2 18 4.3 24 4.8C24.6 11 24.3 18 23.6 24C17 24.7 10 24.6 4.2 23.8C3.5 17 3.7 10.5 4.9 3.8" />
                </svg>
                <div>
                  <h3 className="text-[1.45rem] font-medium leading-tight tracking-tight">{lesson.title}</h3>
                  <p className="mt-2 max-w-[60ch] leading-relaxed text-ink-soft">{lesson.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
