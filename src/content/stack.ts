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

export type Tool = { name: string; path?: string; mark?: string };
type Row = { label: string; tools: Tool[] };
export type Side = { id: string; title: string; line: string; rows: Row[] };

const t = (name: string, icon?: { path: string }, mark?: string): Tool => ({ name, path: icon?.path, mark });

// Two halves of the same work: the systems, and the models that run inside them.
// Logos are Simple Icons paths, all drawn in the site's own colour.
export const sides: Side[] = [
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

const tools = sides.flatMap((side) => side.rows.flatMap((row) => row.tools));

/** The tool behind a name with a version, such as "Symfony 8". Without a logo of its own it gets a dot. */
export const findTool = (name: string): Tool => ({ ...tools.find((tool) => name.startsWith(tool.name)), name });
