"use client";

import { useState } from "react";

import { ArrowRight } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

type Lang = keyof typeof site.cv;

// Pick the language first; both buttons then act on that version of the CV.
export function CvActions() {
  const [lang, setLang] = useState<Lang>("en");
  const cv = site.cv[lang];

  return (
    <div className="mt-8 md:mt-auto md:pt-10">
      <div role="radiogroup" aria-label="CV language" className="inline-flex rounded-full bg-paper p-1 ring-1 ring-line">
        {(Object.keys(site.cv) as Lang[]).map((key) => (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={lang === key}
            onClick={() => setLang(key)}
            className={cn(
              "h-9 rounded-full px-4 text-sm font-medium transition-colors duration-300",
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
