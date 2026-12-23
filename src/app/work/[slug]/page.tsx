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

      <section
        aria-labelledby="problem-title"
        className="mx-auto grid max-w-[1440px] gap-10 px-5 pb-24 md:grid-cols-2 md:gap-16 md:px-10 md:pb-36"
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
