import { ArrowRight } from "@/components/brand-mark";
import { experience } from "@/content/experience";

const toolbox = [
  { group: "Back end", items: ["PHP 8", "Laravel", "Symfony", "FastAPI", "Express", "REST", "RabbitMQ"] },
  { group: "Front end", items: ["React", "TypeScript", "Tailwind CSS", "Inertia", "Vite"] },
  { group: "AI and data", items: ["TensorFlow", "YOLOv8", "OpenCV", "scikit-learn", "MLflow", "Airflow"] },
  { group: "Data and ops", items: ["PostgreSQL", "MySQL", "MongoDB", "Redis", "Docker", "AWS", "GitHub Actions"] },
];

export function Experience() {
  return (
    <section id="experience" aria-labelledby="experience-title" className="mx-auto max-w-[1440px] scroll-mt-16 px-5 py-24 md:px-10 md:py-32">
      <p className="text-sm text-ink-soft">Experience and training</p>
      <h2 id="experience-title" className="mt-6 font-display text-[10vw] uppercase leading-[0.95] md:text-[min(4.6vw,4.6rem)]">
        Where I
        <span className="flex items-center gap-[0.25em]">
          <ArrowRight className="size-[0.8em] text-accent" />
          learned it
        </span>
      </h2>

      <ol className="mt-14 border-t border-line">
        {experience.map((item) => (
          <li key={item.title} className="grid gap-3 border-b border-line py-8 md:grid-cols-[minmax(0,2fr)_minmax(0,4fr)_minmax(0,6fr)] md:gap-10">
            <p className="text-sm tabular-nums text-ink-soft md:pt-1.5">{item.period}</p>
            <div>
              <h3 className="font-display text-xl uppercase leading-tight md:text-2xl">{item.place}</h3>
              <p className="mt-1 text-ink-soft">{item.title}</p>
            </div>
            <p className="max-w-[62ch] leading-relaxed">{item.body}</p>
          </li>
        ))}
      </ol>

      <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {toolbox.map((t) => (
          <div key={t.group} className="rounded-2xl bg-paper-2 p-6">
            <h3 className="font-display text-base uppercase">{t.group}</h3>
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {t.items.map((i) => (
                <li key={i} className="rounded-full border border-ink/15 px-3 py-1 text-sm">
                  {i}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-8 text-ink-soft">Arabic is my first language. I work in English and French.</p>
    </section>
  );
}
