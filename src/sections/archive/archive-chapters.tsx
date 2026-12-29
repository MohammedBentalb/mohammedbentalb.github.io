import { Arrive } from "@/components/arrive";
import { cn } from "@/lib/utils";
import { archive, archiveGroups, type ArchiveProject } from "@/content/archive";
import { ChapterSketch } from "@/sections/archive/chapter-sketch";

/*
  The rest of the work, kept in paper folders: one per kind of project, with its name on the tab, a drawing and
  a sentence on what ties it together, then each project as a readable entry. Folders and entries come in as
  they are reached (styles/project-folders.css, projects-page.css); nothing has to be opened to be read.
*/

function Entry({ project }: { project: ArchiveProject }) {
  const links = [{ label: "Code on GitHub", href: project.repo }, ...(project.more ?? [])];

  return (
    <Arrive as="li" className="entry ruled flex min-w-0 flex-col pb-5 pt-4">
      <div className="flex items-baseline justify-between gap-4">
        <h4 className="min-w-0 text-xl font-semibold leading-tight tracking-tight [overflow-wrap:anywhere]">{project.name}</h4>
        <span className="shrink-0 text-sm tabular-nums text-ink-soft">{project.year}</span>
      </div>
      <p className="mt-2 max-w-[52ch] leading-relaxed text-ink-soft">{project.line}</p>
      <p className="mt-3 text-sm text-ink">
        <span className="sr-only">Built with </span>
        {project.stack.join(", ")}
      </p>
      <ul className="mt-auto flex flex-wrap gap-x-5 pt-2.5 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <a
              href={l.href}
              target="_blank"
              rel="noreferrer"
              className="inline-block py-1.5 text-accent underline decoration-accent/35 underline-offset-4 transition-colors hover:decoration-accent"
            >
              {l.label}
              {l.href !== project.repo && <span className="sr-only"> for {project.name}</span>}
            </a>
          </li>
        ))}
      </ul>
    </Arrive>
  );
}

export function ArchiveChapters() {
  return (
    <div className="space-y-12 md:space-y-16">
      {archiveGroups.map((group, index) => {
        const items = archive.filter((p) => p.group === group.id);
        if (items.length === 0) return null;
        const single = items.length === 1;
        return (
          <section key={group.id} id={group.id} data-anchor aria-labelledby={`${group.id}-title`} className="scroll-mt-24">
            <Arrive
              className="folder"
              data-first={index === 0 || undefined}
              style={{ "--at": index / (archiveGroups.length - 1) } as React.CSSProperties}
            >
              <h3 id={`${group.id}-title`} className="folder-tab">
                <span className="block">{group.label}</span>
              </h3>
              {/* a single project sits beside the introduction instead of leaving the sheet half empty */}
              <div className={cn("folder-sheet", single && "lg:grid lg:grid-cols-2 lg:gap-x-14")}>
                <div className="flow-root pb-6 md:pb-8">
                  <ChapterSketch group={group.id} className="folder-sketch" />
                  <p className="max-w-[46ch] text-pretty leading-relaxed md:text-lg">{group.intro}</p>
                  <p className="folder-count mt-2">
                    {items.length} {single ? "project" : "projects"}
                  </p>
                </div>
                <ul className={cn("grid gap-x-10", !single && "sm:grid-cols-2 lg:grid-cols-3")}>
                  {items.map((p) => (
                    <Entry key={p.name} project={p} />
                  ))}
                </ul>
              </div>
            </Arrive>
          </section>
        );
      })}
    </div>
  );
}
