import {
  siApacheairflow,
  siC,
  siCss,
  siDocker,
  siExpress,
  siFastapi,
  siFigma,
  siGit,
  siGithubactions,
  siHtml5,
  siInertia,
  siJavascript,
  siJira,
  siKeras,
  siLaravel,
  siMlflow,
  siMongodb,
  siMysql,
  siNumpy,
  siOpenapiinitiative,
  siOpencv,
  siPandas,
  siPhp,
  siPostgresql,
  siPusher,
  siPython,
  siRabbitmq,
  siReact,
  siRedis,
  siSass,
  siScikitlearn,
  siStreamlit,
  siSymfony,
  siTailwindcss,
  siTensorflow,
  siTypescript,
  siUltralytics,
  siVite,
  siZod,
} from "simple-icons";

type Tool = { name: string; path?: string; mark?: string };
type Row = { label: string; tools: Tool[] };
type Side = { id: string; title: string; line: string; rows: Row[] };

const t = (name: string, icon?: { path: string }, mark?: string): Tool => ({ name, path: icon?.path, mark });

// Two halves of the same work: the systems, and the models that run inside them.
// Logos are Simple Icons paths, all drawn in the site's own colour.
const sides: Side[] = [
  {
    id: "dev",
    title: "Development",
    line: "The platforms, the APIs and everything that keeps them running.",
    rows: [
      { label: "Languages", tools: [t("PHP 8", siPhp), t("JavaScript", siJavascript), t("TypeScript", siTypescript), t("SQL"), t("C", siC)] },
      {
        label: "Back end",
        tools: [t("Laravel", siLaravel), t("Symfony", siSymfony), t("Express", siExpress), t("REST", siOpenapiinitiative), t("Zod", siZod)],
      },
      { label: "Messaging", tools: [t("RabbitMQ", siRabbitmq), t("Pusher", siPusher), t("Redis", siRedis)] },
      {
        label: "Front end",
        tools: [t("React", siReact), t("Inertia", siInertia), t("Tailwind CSS", siTailwindcss), t("Sass", siSass), t("Vite", siVite), t("HTML", siHtml5), t("CSS", siCss)],
      },
      { label: "Databases", tools: [t("PostgreSQL", siPostgresql), t("MySQL", siMysql), t("MongoDB", siMongodb)] },
      {
        label: "DevOps and tools",
        tools: [t("Docker", siDocker), t("GitHub Actions", siGithubactions), t("AWS", undefined, "aws"), t("Git", siGit), t("Jira", siJira), t("Figma", siFigma)],
      },
    ],
  },
  {
    id: "ai",
    title: "AI and data",
    line: "The models, how they are trained, and how they reach people.",
    rows: [
      { label: "Language", tools: [t("Python", siPython)] },
      { label: "Deep learning", tools: [t("TensorFlow", siTensorflow), t("Keras", siKeras)] },
      { label: "Vision", tools: [t("YOLOv8", siUltralytics), t("OpenCV", siOpencv)] },
      { label: "Machine learning", tools: [t("scikit-learn", siScikitlearn), t("pandas", siPandas), t("NumPy", siNumpy)] },
      { label: "MLOps", tools: [t("MLflow", siMlflow), t("Airflow", siApacheairflow), t("Azure ML")] },
      { label: "Serving", tools: [t("FastAPI", siFastapi), t("Streamlit", siStreamlit)] },
    ],
  },
];

function Chip({ tool }: { tool: Tool }) {
  return (
    <li className="tool-chip inline-flex items-center gap-2 rounded-full border border-ink/15 py-1 pl-2.5 pr-3 text-sm">
      {tool.path ? (
        <svg viewBox="0 0 24 24" aria-hidden="true" className="tool-logo size-3.5 shrink-0">
          <path d={tool.path} fill="currentColor" />
        </svg>
      ) : tool.mark ? (
        <span aria-hidden="true" className="tool-logo font-display text-[0.7rem] leading-none">
          {tool.mark}
        </span>
      ) : (
        <span aria-hidden="true" className="tool-logo size-1.5 shrink-0 rounded-full bg-current" />
      )}
      {tool.name}
    </li>
  );
}

function Half({ side }: { side: Side }) {
  const count = side.rows.reduce((n, r) => n + r.tools.length, 0);
  return (
    <div className="min-w-0">
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="font-display text-2xl uppercase leading-none md:text-3xl">{side.title}</h3>
        <span className="text-sm tabular-nums text-ink-soft">{count} tools</span>
      </div>
      <p className="mt-3 max-w-[40ch] text-ink-soft">{side.line}</p>
      <dl className="mt-8 border-t border-line">
        {side.rows.map((row) => (
          <div key={row.label} className="grid gap-3 border-b border-line py-4 sm:grid-cols-[9.5rem_minmax(0,1fr)] sm:gap-6">
            <dt className="pt-1 text-sm text-ink-soft">{row.label}</dt>
            <dd>
              <ul className="flex flex-wrap gap-1.5">
                {row.tools.map((tool) => (
                  <Chip key={tool.name} tool={tool} />
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function Stack() {
  return (
    <section id="stack" aria-labelledby="stack-title" className="mx-auto max-w-[1440px] scroll-mt-16 px-5 py-24 md:px-10 md:py-32">
      <div data-anchor className="grid gap-6 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] md:items-end">
        <h2 id="stack-title" className="font-display text-[10vw] uppercase leading-[0.95] md:text-[min(4.6vw,4.6rem)]">
          What I build with
        </h2>
        <p className="max-w-[44ch] text-lg leading-relaxed text-ink-soft">
          I work on both sides of the line: the systems people use, and the models that run inside them.
        </p>
      </div>

      <div className="relative mt-14 grid gap-16 lg:grid-cols-2 lg:gap-24">
        {/* the line between the two halves, with the site's oxblood dot where they meet */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-line lg:block">
          <span className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" />
        </div>
        {sides.map((side) => (
          <Half key={side.id} side={side} />
        ))}
      </div>
    </section>
  );
}
