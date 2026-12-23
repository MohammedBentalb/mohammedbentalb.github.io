"use client";

import Image from "next/image";
import { useId, useState } from "react";

import { ArrowRight } from "@/components/brand-mark";
import type { Layer } from "@/content/case-studies";
import { cn } from "@/lib/utils";

/* Small drawings that sit next to an open layer's text. Each one only lays out `items`. */

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="grid grid-cols-2 gap-2">
      {items.map((item, i) => (
        <li key={item} className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-sm backdrop-blur-sm">
          <span className="size-1.5 rounded-full bg-[#f0b04a]" style={{ opacity: 1 - i * 0.08 }} />
          {item}
        </li>
      ))}
    </ul>
  );
}

function Stores({ items }: { items: string[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-5">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-3 text-sm">
          <svg viewBox="0 0 28 34" className="h-9 w-auto shrink-0" aria-hidden="true">
            <ellipse cx="14" cy="6" rx="12" ry="4.5" className="fill-white/25 stroke-white/70" />
            <path d="M2 6v22c0 2.5 5.4 4.5 12 4.5s12-2 12-4.5V6" className="fill-white/10 stroke-white/70" />
            <path d="M2 17c0 2.5 5.4 4.5 12 4.5s12-2 12-4.5" className="fill-none stroke-white/40" />
          </svg>
          {item}
        </li>
      ))}
    </ul>
  );
}

function Events({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item, i) => (
        <li key={item} className="flex items-center gap-3" style={{ paddingLeft: `${i * 14}px` }}>
          <span className="h-px w-6 bg-white/40" />
          <span className="rounded-full border border-white/25 bg-white/10 px-3 py-1 font-mono text-xs">{item}</span>
        </li>
      ))}
    </ul>
  );
}

function Timeline({ items }: { items: string[] }) {
  return (
    <ol className="relative space-y-5 border-l border-white/30 pl-6">
      {items.map((item, i) => (
        <li key={item} className="relative text-sm leading-snug">
          <span className="absolute -left-[31px] top-0 flex size-3.5 items-center justify-center rounded-full bg-[#f0b04a] ring-4 ring-black/40" />
          <span className="block font-mono text-[11px] opacity-60">{i === 0 ? "the admin gets an answer" : "a moment later"}</span>
          {item}
        </li>
      ))}
    </ol>
  );
}

const visuals = { chips: Chips, stores: Stores, events: Events, timeline: Timeline };

/*
  Horizontal accordion: the open layer takes most of the width, the others shrink to a
  slim card showing just their name. Below xl it stacks vertically and opens downwards.
*/
export function LayerAccordion({ layers }: { layers: Layer[] }) {
  const [open, setOpen] = useState(0);
  const baseId = useId();
  const move = (by: number) => setOpen((o) => (o + by + layers.length) % layers.length);

  return (
    <div>
      <div className="mb-6 flex items-center justify-end gap-4">
        <p className="mr-auto text-sm text-ink-soft xl:mr-0">
          ({String(layers.length).padStart(2, "0")}) Layers
        </p>
        <button
          type="button"
          onClick={() => move(-1)}
          aria-label="Previous layer"
          className="flex size-10 items-center justify-center rounded-full border border-ink/20 transition-colors hover:border-ink"
        >
          <ArrowRight className="rotate-180" />
        </button>
        <button
          type="button"
          onClick={() => move(1)}
          aria-label="Next layer"
          className="flex size-10 items-center justify-center rounded-full bg-ink text-paper transition-colors hover:bg-accent hover:text-accent-ink"
        >
          <ArrowRight />
        </button>
      </div>

      <div className="flex flex-col gap-3 xl:h-[clamp(540px,74vh,640px)] xl:flex-row">
        {layers.map((layer, i) => {
          const isOpen = i === open;
          const Visual = visuals[layer.visual];
          const panelId = `${baseId}-panel-${i}`;
          return (
            <section
              key={layer.label}
              aria-labelledby={`${baseId}-tab-${i}`}
              className={cn(
                "group relative isolate flex min-w-0 flex-col overflow-hidden rounded-[28px] p-5 transition-[flex-grow,background-color,color] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)] md:p-7",
                "bg-[#2a0f14] text-[#f6efe6]",
                isOpen ? "xl:grow-[5] xl:basis-0" : "cursor-pointer xl:grow xl:basis-0",
              )}
            >
              {/* The photo, then a wash that keeps text readable: dark when closed, oxblood when open. */}
              <Image
                src={layer.image.src}
                alt={layer.image.alt}
                fill
                sizes="(min-width: 1280px) 60vw, 100vw"
                style={{ objectPosition: layer.image.position }}
                className={cn(
                  "-z-20 object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.2,0,0.2,1)]",
                  isOpen ? "scale-100" : "scale-110 group-hover:scale-[1.04]",
                )}
              />
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 -z-10 transition-opacity duration-700",
                  "bg-[linear-gradient(to_top,rgb(20_6_9/0.92)_0%,rgb(20_6_9/0.45)_45%,rgb(20_6_9/0.15)_100%)]",
                  isOpen ? "opacity-0" : "opacity-100",
                )}
              />
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 -z-10 transition-opacity duration-700",
                  "bg-[linear-gradient(to_top,rgb(58_12_22/0.96)_0%,rgb(90_22_34/0.78)_42%,rgb(122_30_44/0.25)_75%,transparent_100%)]",
                  isOpen ? "opacity-100" : "opacity-0",
                )}
              />

              <div className="flex items-start justify-between gap-3">
                <span className="font-mono text-xs opacity-70">{String(i + 1).padStart(2, "0")}</span>
                <ul
                  className={cn(
                    "absolute left-14 right-20 top-5 hidden flex-wrap gap-2 transition-opacity duration-500 md:top-7 md:flex md:left-16",
                    isOpen ? "opacity-100 delay-300" : "pointer-events-none opacity-0",
                  )}
                  aria-hidden={!isOpen}
                >
                  {layer.tags.map((tag) => (
                    <li key={tag} className="whitespace-nowrap rounded-full bg-white/15 px-3 py-1 text-xs backdrop-blur-sm">
                      {tag}
                    </li>
                  ))}
                </ul>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-9 shrink-0 items-center justify-center rounded-full transition-transform duration-500",
                    isOpen ? "rotate-45 bg-white/15 backdrop-blur-sm" : "bg-[#f6efe6] text-[#161112] group-hover:rotate-90",
                  )}
                >
                  <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <path d="M6 1v10M1 6h10" />
                  </svg>
                </span>
              </div>

              <div className="mt-6 xl:mt-auto">
                <h3 className="text-sm">
                  {/* The whole card is the button: its ::after covers the panel. */}
                  <button
                    type="button"
                    id={`${baseId}-tab-${i}`}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpen(i)}
                    className={cn("text-left after:absolute after:inset-0 after:content-['']", isOpen && "pointer-events-none after:hidden")}
                  >
                    <span className="opacity-75">{layer.label}</span>
                  </button>
                </h3>
                <p
                  className={cn(
                    "mt-1 font-display uppercase leading-[0.95] transition-[font-size] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)]",
                    isOpen ? "text-[clamp(2.25rem,4.2vw,4.25rem)]" : "text-2xl",
                  )}
                >
                  {layer.value}
                </p>

                {/* Rows animate 0fr → 1fr, so the details open smoothly at any height. */}
                <div
                  id={panelId}
                  className={cn(
                    "grid transition-[grid-template-rows,opacity] duration-700 ease-[cubic-bezier(0.7,0,0.2,1)]",
                    isOpen ? "grid-rows-[1fr] opacity-100 delay-150" : "grid-rows-[0fr] opacity-0",
                  )}
                  inert={!isOpen}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div className="grid gap-8 pt-6 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:items-end xl:w-[clamp(30rem,46vw,46rem)]">
                      <div>
                        <p className="max-w-[46ch] leading-relaxed">{layer.body}</p>
                        <ul className="mt-5 space-y-2 text-sm">
                          {layer.points.map((point) => (
                            <li key={point} className="flex gap-3 opacity-85">
                              <span aria-hidden="true" className="mt-2 h-px w-3 shrink-0 bg-current" />
                              {point}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <Visual items={layer.items} />
                    </div>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
