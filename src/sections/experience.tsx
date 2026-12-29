import { Arrive } from "@/components/arrive";
import { ArrowRight } from "@/components/brand-mark";
import { RisingLine } from "@/components/rising-line";
import { experience } from "@/content/experience";

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="mx-auto max-w-[1440px] scroll-mt-16 px-5 py-24 md:px-10 md:py-32">
      <Arrive className="reveal">
        <p className="rise-late text-sm text-ink-soft">Experience and training</p>
        <h2 id="experience-title" className="mt-6 font-display text-[10vw] uppercase leading-[0.95] md:text-[min(4.6vw,4.6rem)]">
          <RisingLine>Where I</RisingLine>{" "}
          <RisingLine index={1} className="flex items-center gap-[0.25em]">
            <ArrowRight className="size-[0.8em] text-accent" />
            learned it
          </RisingLine>
        </h2>
      </Arrive>

      <ol className="mt-14 border-t border-line">
        {experience.map((item) => (
          <Arrive as="li" key={item.title} className="path-row grid gap-3 border-b border-line py-8 md:grid-cols-[minmax(0,2fr)_minmax(0,4fr)_minmax(0,6fr)] md:gap-10">
            <p className="text-sm tabular-nums text-ink-soft md:pt-1.5">{item.period}</p>
            <div className="path-stop pl-5 md:pl-0" data-now={/now/i.test(item.period)}>
              <h3 className="font-display text-xl uppercase leading-tight md:text-2xl">{item.place}</h3>
              <p className="mt-1 text-ink-soft">{item.title}</p>
            </div>
            <p className="max-w-[62ch] leading-relaxed">{item.body}</p>
          </Arrive>
        ))}
      </ol>

      <Arrive className="reveal mt-8">
        <p className="rise-late text-ink-soft">Arabic is my first language. I work in English and French.</p>
      </Arrive>
    </section>
  );
}
