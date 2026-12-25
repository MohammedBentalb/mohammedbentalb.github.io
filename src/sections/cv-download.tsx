"use client";

import { useState } from "react";

import { ArrowRight } from "@/components/brand-mark";
import { CvActions } from "@/sections/cv-actions";
import { CvSheets, type CvLang } from "@/sections/cv-sheets";

export function CvDownload() {
  const [lang, setLang] = useState<CvLang>("en");

  return (
    <section id="cv" aria-labelledby="cv-title" className="scroll-mt-16 overflow-hidden bg-paper-2/60">
      <div className="mx-auto grid max-w-[1440px] gap-14 px-5 pt-24 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-16 md:px-10 md:pt-32 [&>*]:min-w-0">
        <div className="flex flex-col lg:pb-24">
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
          <CvActions lang={lang} onPick={setLang} />
        </div>
        <CvSheets lang={lang} onPick={setLang} />
      </div>
    </section>
  );
}
