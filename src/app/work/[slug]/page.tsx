import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getProject, projects } from "@/content/projects";
import { projectJsonLd } from "@/lib/json-ld";
import { getCaseStudy } from "@/content/case-studies";
import { Toaster } from "@/components/ui/sonner";
import { CaseHero } from "@/sections/case-study/case-hero";
import { Built } from "@/sections/case-study/built";
import { CaseStudy } from "@/sections/case-study/case-study";
import { Problem } from "@/sections/case-study/problem";
import { ProjectNav } from "@/sections/case-study/project-nav";
import { ProjectSection } from "@/sections/project-section";
import { ProjectShowcase } from "@/sections/project-showcase";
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
  const previous = projects.at(index - 1)!; // before the first comes the last
  const study = getCaseStudy(project.slug);

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(projectJsonLd(project)),
        }}
      />

      <CaseHero project={project} />

      <div className="page-enter">
        <Problem project={project} />
        <Built project={project} />
      </div>

      {study ? (
        <CaseStudy study={study} />
      ) : (
        <>
        <ProjectSection
          project={project}
          showCaseLink={false}
          showIntro={false}
          decisions={project.decisions.length}
          tone="default"
        >
          <ProjectShowcase slug={project.slug} />
        </ProjectSection>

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

      <ProjectNav previous={previous} next={next} />
      {project.slug === "lantern" && <Toaster />}
    </article>
  );
}
