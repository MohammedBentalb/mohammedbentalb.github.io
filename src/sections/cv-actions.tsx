"use client";

import { ArrowRight } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";
import type { CvLang } from "@/sections/cv-sheets";

// Pick the language first; both buttons then act on that version of the CV.
export function CvActions({ lang, onPick }: { lang: CvLang; onPick: (lang: CvLang) => void }) {
  const cv = site.cv[lang];

  return (
    <div className="mt-8 lg:mt-auto lg:pt-10">
      <div role="group" aria-label="CV language" className="inline-flex rounded-full bg-paper p-1 ring-1 ring-line">
        {(Object.keys(site.cv) as CvLang[]).map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={lang === key}
            onClick={() => onPick(key)}
            className={cn(
              "h-10 rounded-full px-4 text-sm font-medium transition-colors duration-300",
              lang === key ? "bg-ink text-paper" : "text-ink-soft hover:text-ink",
            )}
          >
            {site.cv[key].label}
          </button>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <Button asChild size="lg" variant="accent">
          <a href={cv.path} download={cv.file}>
            Download CV
            <ArrowRight className="rotate-90" />
          </a>
        </Button>
        <Button asChild size="lg" variant="outline">
          <a href={cv.path} target="_blank" rel="noreferrer" hrefLang={lang}>
            Open in a new tab
          </a>
        </Button>
      </div>
      <p className="mt-4 text-sm text-ink-soft">
        PDF, one page, in {lang === "en" ? "English" : "French"}, {cv.size}
      </p>
    </div>
  );
}
