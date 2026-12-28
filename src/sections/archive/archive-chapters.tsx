import { archive, archiveGroups, type ArchiveProject } from "@/content/archive";

/*
  The rest of the work, set like a catalogue: one chapter per kind of project, a sentence on
  what ties it together, then each project as a readable entry. Nothing opens or slides;
  everything is there to read.
*/

function Entry({ project }: { project: ArchiveProject }) {
  const links = [{ label: "Code on GitHub", href: project.repo }, ...(project.more ?? [])];

  return (
    <li className="flex min-w-0 flex-col border-t border-line pt-5">
      <div className="flex items-baseline justify-between gap-4">
        <h4 className="min-w-0 font-display text-2xl leading-tight [overflow-wrap:anywhere] md:text-[1.75rem]">{project.name}</h4>
        <span className="shrink-0 text-sm tabular-nums text-ink-soft">{project.year}</span>
      </div>
      <p className="mt-3 max-w-[52ch] leading-relaxed text-ink-soft">{project.line}</p>
      <p className="mt-4 text-sm text-ink">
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
              className="inline-block py-1.5 underline decoration-ink/25 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
            >
              {l.label}
              {l.href !== project.repo && <span className="sr-only"> for {project.name}</span>}
            </a>
          </li>
        ))}
      </ul>
    </li>
  );
}

export function ArchiveChapters() {
  return (
    <div className="space-y-20 md:space-y-28">
      {archiveGroups.map((group) => {
        const items = archive.filter((p) => p.group === group.id);
        if (items.length === 0) return null;
        return (
          <section
            key={group.id}
            id={group.id}
            aria-labelledby={`${group.id}-title`}
            className="grid scroll-mt-24 gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16"
          >
            <header className="lg:sticky lg:top-28 lg:self-start">
              <h3 id={`${group.id}-title`} className="font-display text-3xl uppercase leading-none md:text-[2.6rem]">
                {group.label}
              </h3>
              <p className="mt-5 max-w-[34ch] text-lg leading-relaxed">{group.intro}</p>
              <p className="mt-5 text-sm text-ink-soft">
                {items.length} {items.length === 1 ? "project" : "projects"}
              </p>
            </header>
            <ul className="grid gap-x-10 gap-y-12 sm:grid-cols-2">
              {items.map((p) => (
                <Entry key={p.name} project={p} />
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
