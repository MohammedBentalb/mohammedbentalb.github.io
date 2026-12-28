import Image from "next/image";

import Link from "@/components/transition/transition-link";
import type { Project } from "@/content/projects";

/** The foot of a project page: the project before and the one after, as two small prints lying on the paper. */
export function ProjectNav({ previous, next }: { previous: Project; next: Project }) {
  return (
    <nav aria-label="Other projects" className="case-nav">
      <Print project={previous} way="previous" />
      <Print project={next} way="next" />
    </nav>
  );
}

function Print({ project, way }: { project: Project; way: "previous" | "next" }) {
  return (
    <Link href={`/work/${project.slug}`} className="case-nav-link" data-way={way}>
      <span className="case-nav-print">
        <Image src={project.cover.src} alt="" width={300} height={400} sizes="160px" />
      </span>
      <span className="case-nav-words">
        <span className="case-nav-way">
          {way}
          <svg aria-hidden="true" viewBox="0 0 44 20">
            <path d="M2 11C13 6.5 27 6 41 10M32 3.5L41 10L31.5 16.5" />
          </svg>
        </span>
        <span className="case-nav-name">{project.title}</span>
        <span className="case-nav-line">{project.tagline}</span>
      </span>
    </Link>
  );
}
