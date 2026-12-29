"use client";

import { useRef } from "react";

import en from "@/assets/cv-en.webp";
import fr from "@/assets/cv-fr.webp";
import { site } from "@/content/site";
import { useArrive } from "@/lib/use-arrive";

export type CvLang = keyof typeof site.cv;

const pages = { en, fr } satisfies Record<CvLang, { src: string; width: number; height: number }>;

/** The two CVs as real pages lying on the desk. The chosen language is on top; the other peeks out and can be picked. */
export function CvSheets({ lang, onPick }: { lang: CvLang; onPick: (lang: CvLang) => void }) {
  const desk = useRef<HTMLDivElement>(null);
  useArrive(desk);

  return (
    <div ref={desk} className="cv-sheets">
      {(Object.keys(pages) as CvLang[]).map((key) => {
        const page = pages[key];
        const top = key === lang;
        return (
          // The sheet itself never changes, only what it does, so it can slide to its new place.
          <div key={key} data-top={top} className="cv-sheet">
            {/* eslint-disable-next-line @next/next/no-img-element -- a local, already sized page image */}
            <img src={page.src} width={page.width} height={page.height} alt={top ? `First page of my CV, ${site.cv[key].label} version` : ""} loading="lazy" decoding="async" />
            {top ? (
              <a href={site.cv[key].path} target="_blank" rel="noreferrer" aria-label={`Open my CV, ${site.cv[key].label} version`} />
            ) : (
              // The language switch does the same job for keyboards and screen readers.
              <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => onPick(key)} />
            )}
          </div>
        );
      })}
    </div>
  );
}
