import Image from "next/image";

import { ToolChip } from "@/components/tool-chip";
import type { Project } from "@/content/projects";
import { findTool } from "@/content/stack";

/** What I made, piece by piece, beside a photo that stays while the list is read. */
export function Built({ project }: { project: Project }) {
  return (
    <section
      aria-labelledby="built-title"
      className="mx-auto grid max-w-[1440px] gap-10 px-5 pb-16 pt-24 md:px-10 md:pb-20 md:pt-36 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20"
    >
      <div className="case-photo">
        <Image src={project.cover.src} alt={project.cover.alt} fill sizes="(min-width: 1024px) 38vw, 100vw" className="object-cover object-[50%_38%]" />
      </div>
      <div>
        <h2 id="built-title" className="font-display text-[9vw] uppercase leading-[0.95] md:text-[min(4.6vw,4.6rem)]">
          What I built
        </h2>
        <dl className="mt-8 md:mt-10">
          {project.built.map((piece) => (
            <div key={piece.name} className="case-piece">
              <dt>{piece.name}</dt>
              <dd>{piece.body}</dd>
            </div>
          ))}
        </dl>
        <ul className="mt-8 flex flex-wrap gap-1.5" aria-label="Stack">
          {project.stack.map((name) => (
            <ToolChip key={name} tool={findTool(name)} />
          ))}
        </ul>
        <ul className="mt-6 flex flex-wrap gap-x-5 text-sm">
          {project.repos.map((repo) => (
            <li key={repo.href}>
              <a
                href={repo.href}
                target="_blank"
                rel="noreferrer"
                className="inline-block py-1.5 underline decoration-ink/25 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
              >
                {repo.label} on GitHub
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
