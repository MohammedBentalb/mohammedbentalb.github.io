import { Hero } from "@/sections/hero";
import { Intro } from "@/sections/intro";
import { WorkCards } from "@/sections/work-cards";
import { CaseStudiesThread, CaseStudiesRail } from "@/sections/case-studies-thread";
import { ProjectSection } from "@/sections/project-section";
import { ProjectShowcase, darkProjects } from "@/sections/project-showcase";
import { Stack } from "@/sections/stack";
import { Experience } from "@/sections/experience";
import { CvDownload } from "@/sections/cv-download";
import { Contact } from "@/sections/contact";
import { projects } from "@/content/projects";

// Fully static: rendered once at build time and served from the CDN.
export default function HomePage() {
  return (
    <>
      <Hero />
      <Intro />
      <WorkCards />
      <CaseStudiesThread />
      {projects.map((project, i) => (
        <ProjectSection
          key={project.slug}
          project={project}
          tone={darkProjects.has(project.slug) ? "dark" : "default"}
          order={{ index: i + 1, total: projects.length }}
        >
          <ProjectShowcase slug={project.slug} />
        </ProjectSection>
      ))}
      <CaseStudiesRail />
      <Stack />
      <Experience />
      <CvDownload />
      <Contact />
    </>
  );
}
