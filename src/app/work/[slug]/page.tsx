import type { Metadata } from "next";
import Link from "@/components/transition/transition-link";
import { notFound } from "next/navigation";

import { getProject, projects } from "@/content/projects";
import { projectJsonLd } from "@/lib/json-ld";
import { getCaseStudy } from "@/content/case-studies";
import { CaseHero } from "@/sections/case-study/case-hero";
import { CaseStudy } from "@/sections/case-study/case-study";
import { ProjectSection } from "@/sections/project-section";
import { ProjectShowcase, darkProjects } from "@/sections/project-showcase";
import { CodeExcerpt } from "@/sections/case-study/code-excerpt";

type Params = { slug: string };

// Every project page is generated at build time. Unknown slugs hit notFound().
export function generateStaticParams(): Params[] {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: `${project.title}: ${project.kind}`,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: {
      type: "article",
      url: `/work/${project.slug}`,
      title: project.title,
      description: project.summary,
      images: [{ url: `/og/${project.slug}.png`, width: 1200, height: 630, alt: project.title }],
    },
    twitter: { card: "summary_large_image", images: [`/og/${project.slug}.png`] },
  };
}

export default async function ProjectPage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];
  const study = getCaseStudy(project.slug);

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(projectJsonLd(project)),
        }}
      />

      <CaseHero project={project} dark={!study && darkProjects.has(project.slug)} />

      {study ? (
        <CaseStudy project={project} study={study} />
      ) : (
        <>
      <div className="page-enter">
      {/* What it is for comes first, then the demo that shows it running. */}
      {/* Matches the demo's tone below (NeuroVision is always dark), so the page reads as one block. */}
      <div className={darkProjects.has(project.slug) ? "dark bg-[#0a0708] text-ink" : undefined}>
      <section
        aria-labelledby="problem-title"
        className="mx-auto grid max-w-[1440px] gap-10 px-5 pb-4 pt-16 md:grid-cols-2 md:gap-16 md:px-10 md:pt-24"
      >
        <div>
          <h2
            id="problem-title"
            className="border-t border-line pt-5 font-display text-2xl uppercase"
          >
            The problem
          </h2>
          <p className="mt-4 max-w-[58ch] text-lg leading-relaxed">
            {project.problem}
          </p>
        </div>
        <div>
          <h2 className="border-t border-line pt-5 font-display text-2xl uppercase">
            What I built
          </h2>
          <ul className="mt-4 space-y-3">
            {project.built.map((item) => (
              <li
                key={item}
                className="max-w-[60ch] leading-relaxed text-ink-soft"
              >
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
      </div>
        <ProjectSection
          project={project}
          showCaseLink={false}
          showIntro={false}
          decisions={project.decisions.length}
          tone={darkProjects.has(project.slug) ? "dark" : "default"}
        >
          <ProjectShowcase slug={project.slug} />
        </ProjectSection>
      </div>

      {project.snippets && project.snippets.length > 0 && (
        <section aria-labelledby="snippets-title" className="mx-auto max-w-[1440px] px-5 pb-24 md:px-10 md:pb-32">
          <h2 id="snippets-title" className="border-t border-line pt-5 font-display text-2xl uppercase">
            From the code
          </h2>
          <div className="mt-8 divide-y divide-line">
            {project.snippets.map((snippet) => (
              <div
                key={snippet.title}
                className="grid gap-6 py-10 first:pt-2 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14 [&>*]:min-w-0"
              >
                <div>
                  <h3 className="font-display text-xl uppercase leading-tight md:text-2xl">{snippet.title}</h3>
                  <p className="mt-3 max-w-[48ch] leading-relaxed text-ink-soft">{snippet.body}</p>
                </div>
                <CodeExcerpt excerpt={snippet.code} className="code-tight" />
              </div>
            ))}
          </div>
        </section>
      )}

        </>
      )}

      <Link
        href={`/work/${next.slug}`}
        className="group block border-t border-line"
      >
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 py-14 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6 md:px-10">
          <span className="shrink-0 text-ink-soft">Next project</span>
          <span className="min-w-0 font-display text-[11vw] uppercase leading-none transition-colors group-hover:text-accent sm:text-5xl md:text-8xl">
            {next.title}
          </span>
        </div>
      </Link>
    </article>
  );
}
