import type { Project } from "@/content/projects";
import { Scene } from "@/sections/case-study/scene";

/** What the project is for: one large sentence with a few words underlined by pen, and a drawing of the problem itself. */
export function Problem({ project }: { project: Project }) {
  const { lead, rest } = project.problem;
  return (
    <section
      aria-labelledby="problem-title"
      className="mx-auto grid max-w-[1440px] items-center gap-12 px-5 pt-20 md:px-10 md:pt-28 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20"
    >
      <div>
        <h2 id="problem-title" className="sr-only">
          The problem
        </h2>
        <p className="case-lead">
          {lead.before}
          <span className="case-marked">
            {lead.marked}
            <svg aria-hidden="true" viewBox="0 0 300 14" preserveAspectRatio="none">
              <path d="M3 8C52 4 120 3.5 180 5.2C224 6.4 262 7.4 297 5C250 7.6 190 9 138 10.6" />
            </svg>
          </span>
          {lead.after}
        </p>
        <div className="mt-8 space-y-4 md:mt-10">
          {rest.map((paragraph) => (
            <p key={paragraph} className="max-w-[56ch] text-lg leading-relaxed text-ink-soft">
              {paragraph}
            </p>
          ))}
        </div>
      </div>
      <Scene slug={project.slug} />
    </section>
  );
}
