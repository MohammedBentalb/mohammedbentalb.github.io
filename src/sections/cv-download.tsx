import { ArrowRight } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";

// What the one-page CV covers, so a recruiter knows what they're downloading.
const contents = [
  { title: "Skills", body: "PHP, TypeScript, Python, Laravel, Symfony, React, FastAPI, TensorFlow, YOLOv8, Docker, AWS" },
  { title: "Training", body: "YouCode (UM6P & Simplon), full-stack & AI developer programme, 2025 to now" },
  { title: "Experience", body: "Palace Agency, full-stack developer intern, May to July 2026" },
  { title: "Projects", body: "NeuroVision, Medix and Istichara, out of 20+ shipped" },
  { title: "Languages", body: "Arabic (native), English (advanced), French (intermediate)" },
];

export function CvDownload() {
  return (
    <section id="cv" aria-labelledby="cv-title" className="scroll-mt-16 bg-paper-2/60">
      <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-24 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-16 md:px-10 md:py-32 [&>*]:min-w-0">
        <div className="flex flex-col">
          <p className="text-sm text-ink-soft">Résumé</p>
          <h2 id="cv-title" className="mt-6 font-display text-[10vw] uppercase leading-[0.95] md:text-[min(4.6vw,4.6rem)]">
            Take it
            <span className="flex items-center gap-[0.25em]">
              <ArrowRight className="size-[0.8em] text-accent" />
              with you
            </span>
          </h2>
          <p className="mt-6 max-w-[40ch] text-lg leading-relaxed">
            Everything on this site on a single page, ready to forward to your team.
          </p>
          <div className="mt-8 flex flex-wrap gap-3 md:mt-auto md:pt-10">
            <Button asChild size="lg" variant="accent">
              <a href={site.cvPath} download="Mohammed-Bentalb-CV.pdf">
                Download CV
                <ArrowRight className="rotate-90" />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href={site.cvPath} target="_blank" rel="noreferrer">
                Open in a new tab
              </a>
            </Button>
          </div>
          <p className="mt-4 text-sm text-ink-soft">PDF, one page, in French, 253 KB</p>
        </div>

        <dl className="border-t border-ink/80">
          {contents.map((c) => (
            <div key={c.title} className="grid gap-1 border-b border-line py-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-6">
              <dt className="font-display text-base uppercase">{c.title}</dt>
              <dd className="leading-relaxed text-ink-soft">{c.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
