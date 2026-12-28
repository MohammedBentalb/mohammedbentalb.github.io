/**
 * Everything else worth showing, picked from the public GitHub account.
 * Each line was checked against the repo's code, not only its name.
 * The four case studies live in projects.ts and are not repeated here.
 */

export type ArchiveGroup = "platforms" | "ai" | "interfaces" | "systems";

export type ArchiveProject = {
  name: string;
  year: number;
  group: ArchiveGroup;
  /** One plain sentence: what it is and what is interesting about it. */
  line: string;
  stack: string[];
  repo: string;
  /** Extra repos when the project spans several (microservices). */
  more?: { label: string; href: string }[];
};

const GH = "https://github.com/MohammedBentalb";

export const archiveGroups: { id: ArchiveGroup; label: string; intro: string }[] = [
  {
    id: "platforms",
    label: "Platforms and APIs",
    intro:
      "Systems split into services, the gateways that guard them, and one framework I wrote myself to understand what the real ones do for me.",
  },
  {
    id: "ai",
    label: "AI and data",
    intro: "Models trained, compared and tracked, from a six-emotion text classifier to a forecast that runs in the cloud.",
  },
  {
    id: "interfaces",
    label: "Interfaces",
    intro: "Front ends where the motion and the small details were the point.",
  },
  {
    id: "systems",
    label: "Low level",
    intro: "Where I learned what the languages above it are hiding.",
  },
];

export const archive: ArchiveProject[] = [
  {
    name: "RareCare",
    year: 2026,
    group: "platforms",
    line: "Care platform for rare diseases, split into patient, treatment, records and disease services behind a Symfony gateway that signs JWTs into cookies and publishes login events.",
    stack: ["Symfony", "Messenger", "JWT", "Docker", "Swagger"],
    repo: `${GH}/RareCare`,
    more: [{ label: "Gateway", href: `${GH}/rareCare-gateway` }],
  },
  {
    name: "GreenTech",
    year: 2026,
    group: "platforms",
    line: "Plant shop rebuilt as microservices: a Symfony gateway with a service registry, a Laravel product service and a React client.",
    stack: ["Symfony", "Laravel", "React", "TypeScript"],
    repo: `${GH}/GatewayGreenTech`,
    more: [
      { label: "Products", href: `${GH}/ProductService-GreenTech` },
      { label: "Client", href: `${GH}/Client-GreenTech` },
    ],
  },
  {
    name: "EasyColoc",
    year: 2026,
    group: "platforms",
    line: "Shared-flat expenses: roommates log bills, the app works out each person's fair share and who owes whom, and invites arrive as signed email tokens.",
    stack: ["Laravel", "PostgreSQL", "Docker", "Blade"],
    repo: `${GH}/EasyColoc`,
  },
  {
    name: "ApexMercato",
    year: 2026,
    group: "platforms",
    line: "Football transfer market API on a framework I wrote: router, request and response objects, a DI container and an ORM driven by PHP attributes.",
    stack: ["PHP 8", "PDO", "MySQL"],
    repo: `${GH}/ApexMercato`,
    more: [{ label: "First ORM", href: `${GH}/event-manager` }],
  },
  {
    name: "Filehub",
    year: 2024,
    group: "platforms",
    line: "Upload and exchange files: an Express and MongoDB API with Multer uploads and JWT sessions, and a React client.",
    stack: ["Express", "MongoDB", "React", "JWT"],
    repo: `${GH}/Filehub--server`,
    more: [{ label: "Client", href: `${GH}/Filehub---Client` }],
  },
  {
    name: "Next Auth v5",
    year: 2024,
    group: "platforms",
    line: "Full auth flow in Next.js: email and password plus Google sign-in, email verification and role-protected routes.",
    stack: ["Next.js", "Auth.js", "Prisma"],
    repo: `${GH}/Next-AuthV5`,
  },
  {
    name: "MoodLens",
    year: 2026,
    group: "ai",
    line: "Reads the emotion in a sentence, across six classes. A TF-IDF baseline, a plain RNN and an LSTM compared on the same split; the LSTM wins at 0.90 accuracy.",
    stack: ["TensorFlow", "scikit-learn", "NLP"],
    repo: `${GH}/MoodLens`,
  },
  {
    name: "CardProfiler",
    year: 2026,
    group: "ai",
    line: "Groups credit-card customers with PCA, K-Means and DBSCAN, then trains a classifier for new ones. Every run is tracked in MLflow and the best model is promoted in the registry.",
    stack: ["scikit-learn", "MLflow", "pandas"],
    repo: `${GH}/CardProfiler`,
  },
  {
    name: "Power forecast on Azure",
    year: 2026,
    group: "ai",
    line: "Forecasts electricity consumption: Data Factory moves the raw data into storage, and Azure ML pipelines train and serve the model.",
    stack: ["Azure ML", "Data Factory", "Python"],
    repo: `${GH}/azure-ML-training-and-inferance`,
  },
  {
    name: "Ethos Untamed",
    year: 2026,
    group: "interfaces",
    line: "Multi-page website for a game, with character, weapon and reward pages and a Sass build.",
    stack: ["HTML", "Sass", "JavaScript"],
    repo: `${GH}/Ethos-Untamed`,
  },
  {
    name: "Layers",
    year: 2025,
    group: "interfaces",
    line: "Landing page for a design tool, with a draggable image board and carousels that scroll in opposite directions.",
    stack: ["Next.js", "Tailwind", "Framer Motion"],
    repo: `${GH}/Layers`,
  },
  {
    name: "Audiophile",
    year: 2024,
    group: "interfaces",
    line: "Multi-page audio store with a cart and checkout, built close to a professional design file.",
    stack: ["Next.js", "TypeScript", "Tailwind"],
    repo: `${GH}/Audiophile-e-commerce`,
  },
  {
    name: "Simple shell",
    year: 2023,
    group: "systems",
    line: "A Unix shell in C, written with a partner: parsing, PATH lookup, built-ins like cd, and process forking.",
    stack: ["C", "POSIX"],
    repo: `${GH}/simple_shell`,
  },
];
