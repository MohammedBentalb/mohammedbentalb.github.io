import { codeToHtml, createCssVariablesTheme } from "shiki";

import { DragScroll } from "@/components/drag-scroll";
import type { CodeExcerpt as Excerpt } from "@/content/case-studies";

// Colours come from CSS variables (see .code-excerpt in globals.css), so one highlight works in both themes.
const theme = createCssVariablesTheme({ name: "site", variablePrefix: "--code-" });

// Highlighted at build time: the page ships plain HTML, no highlighter in the browser.
async function highlight(source: string, lang: Excerpt["lang"]): Promise<string> {
  // PHP excerpts start mid-file, so the grammar needs an opening tag; it is removed again below.
  const html = await codeToHtml(lang === "php" ? `<?php\n${source}` : source, { lang, theme, tabindex: false });
  return lang === "php" ? html.replace(/<span class="line">.*?<\/span>\n/, "") : html;
}

export async function CodeExcerpt({ excerpt, className }: { excerpt: Excerpt; className?: string }) {
  const html = await highlight(excerpt.source, excerpt.lang);

  return (
    <figure className={`code-excerpt overflow-hidden rounded-xl ${className ?? ""}`}>
      <figcaption className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-2.5 font-mono text-xs">
        <span className="truncate opacity-70">{excerpt.file}</span>
        <a href={excerpt.href} target="_blank" rel="noreferrer" className="shrink-0 underline-offset-4 hover:underline">
          View on GitHub
        </a>
      </figcaption>
      <DragScroll innerClassName="code-body p-4 text-[13px] leading-relaxed" railClassName="text-[#d2ad62]">
        <div dangerouslySetInnerHTML={{ __html: html }} />
      </DragScroll>
    </figure>
  );
}
