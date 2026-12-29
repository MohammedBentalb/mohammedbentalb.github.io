import type { Metadata } from "next";
import Image from "next/image";

import Link from "@/components/transition/transition-link";
import { Arrive } from "@/components/arrive";
import { ArrowRight } from "@/components/brand-mark";
import { RisingLine } from "@/components/rising-line";
import { archive, archiveGroups } from "@/content/archive";
import { projects } from "@/content/projects";
import { SITE_URL } from "@/content/site";
import { ArchiveChapters } from "@/sections/archive/archive-chapters";

const total = archive.length + projects.length;

export const metadata: Metadata = {
  title: "All projects",
  description: `Every project worth opening from Mohammed Bentalb's GitHub: ${total} builds across microservice platforms, machine learning, interfaces and C.`,
  alternates: { canonical: "/projects" },
  openGraph: { url: "/projects", title: "All projects by Mohammed Bentalb", images: ["/og/home.png"] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  name: "All projects",
  url: `${SITE_URL}/projects`,
  mainEntity: {
    "@type": "ItemList",
    itemListElement: [
      ...projects.map((p) => ({ name: p.title, url: `${SITE_URL}/work/${p.slug}` })),
      ...archive.map((p) => ({ name: p.name, url: p.repo })),
    ].map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })),
  },
};

export default function ProjectsPage() {
  return (
    <article className="projects-page pb-24 pt-32 md:pb-36 md:pt-44">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* on the screen from the start, so it plays as the page opens */}
      <header data-arrive="go" className="reveal mx-auto max-w-[1440px] px-5 md:px-10">
        <Link href="/#work" className="rise-late inline-flex items-center gap-2 text-sm text-ink-soft transition-colors hover:text-ink">
          <ArrowRight className="rotate-180" />
          Back to selected work
        </Link>
        <div className="mt-8 grid gap-8 md:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] md:items-end [&>*]:min-w-0">
          <h1 className="font-display text-[13vw] uppercase leading-[0.9] md:text-[min(8vw,8.5rem)]">
            <RisingLine>
              All{" "}
              <span className="relative inline-block text-accent">
                <svg aria-hidden="true" viewBox="0 0 170 100" preserveAspectRatio="none" className="hand-ring">
                  <path pathLength={1} d="M119 7C75 -2 20 10 7 40C-7 74 44 98 95 96C146 93 173 70 167 42C160 16 116 1 65 9" />
                </svg>
                <span className="relative">{total}</span>
              </span>
            </RisingLine>{" "}
            <RisingLine index={1}>projects</RisingLine>
          </h1>
          <p className="rise-late max-w-[42ch] text-lg leading-relaxed md:text-xl">
            The four case studies, then everything else on my GitHub that I would still open today: gateways, models,
            interfaces and one shell in C, grouped by the kind of problem they solve.
          </p>
        </div>
      </header>

      <section aria-labelledby="studies-title" className="mx-auto mt-20 max-w-[1440px] px-5 md:mt-28 md:px-10">
        <div data-arrive="go" className="ruled pt-5">
          <h2 id="studies-title" className="text-sm text-ink-soft">
            Case studies, with live demos
          </h2>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {projects.map((p, i) => (
            <Arrive as="li" key={p.slug} className="study min-w-0" style={{ "--i": i } as React.CSSProperties}>
              <Link
                href={`/work/${p.slug}`}
                className="group relative block aspect-[4/5] overflow-hidden rounded-2xl bg-paper-2 md:aspect-[5/4]"
              >
                <Image
                  src={p.cover.src}
                  alt={p.cover.alt}
                  fill
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.06]"
                />
                <span className="study-name absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4 pt-16 text-[#f1ece4]">
                  <span className="min-w-0">
                    <span className="block font-display text-[clamp(0.9rem,4.2vw,1.125rem)] uppercase leading-tight md:text-base lg:text-lg">{p.title}</span>
                    <span className="mt-0.5 block text-sm leading-snug text-[#f1ece4]/80">{p.tagline}</span>
                  </span>
                  <span className="hidden size-9 shrink-0 items-center justify-center rounded-full border border-[#f1ece4]/60 transition-colors lg:flex duration-300 group-hover:border-[#8e2433] group-hover:bg-[#8e2433]">
                    <ArrowRight />
                  </span>
                </span>
              </Link>
            </Arrive>
          ))}
        </ul>
      </section>

      <section aria-labelledby="index-title" className="mx-auto mt-20 max-w-[1440px] px-5 md:mt-28 md:px-10">
        <Arrive className="ruled mb-14 flex flex-col gap-3 pt-5 sm:flex-row sm:items-baseline sm:justify-between md:mb-20">
          <h2 id="index-title" className="text-sm text-ink-soft">
            Everything else
          </h2>
          <nav aria-label="Chapters">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {archiveGroups.map((g) => (
                <li key={g.id}>
                  <Link href={`#${g.id}`} className="underline decoration-ink/25 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent">
                    {g.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Arrive>
        <ArchiveChapters />
      </section>
    </article>
  );
}
