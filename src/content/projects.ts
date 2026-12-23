export type RepoLink = {
  label: string;
  href: string;
};

export type Decision = {
  title: string;
  body: string;
};

export type Project = {
  slug: string;
  title: string;
  /** What the project is, in a few words. Shown on case-study headers. */
  kind: string;
  /** Two or three words for the image cards. */
  tagline: string;
  year: number;
  summary: string;
  /** The problem in plain language, for the case-study page. */
  problem: string;
  built: string[];
  decisions: Decision[];
  stack: string[];
  repos: RepoLink[];
  cover: { src: string; alt: string };
  /** Wide photo that opens the case-study page; `position` keeps its subject in frame. */
  hero: { src: string; alt: string; position: string };
};

const GH = "https://github.com/MohammedBentalb";

export const projects: Project[] = [
  {
    slug: "medix",
    tagline: "Microservices platform",
    title: "Medix",
    kind: "Medical platform in five services",
    year: 2026,
    summary:
      "A clinic platform split into a gateway, a service registry and three domain services that talk over RabbitMQ.",
    problem:
      "Patients, doctors and admins share one product, but scheduling, medical records and accounts change at different speeds and fail in different ways. Medix splits them so one failing service doesn't take the others down.",
    built: [
      "A Symfony API gateway that verifies JWTs, checks roles and permissions per route, and forwards requests, including rebuilt multipart uploads.",
      "A Laravel discovery service. Each service sends a heartbeat every minute carrying its own route table; a service silent for 90 seconds is marked unhealthy and announced on the bus.",
      "Users, Scheduling and Records services in Laravel, each with its own PostgreSQL database, Docker image, Nginx and Supervisor.",
      "A React 19 client with TanStack Query, React Hook Form and Zod.",
    ],
    decisions: [
      {
        title: "No hardcoded routes in the gateway",
        body: "Services announce their own routes in a heartbeat every minute. The gateway asks discovery for the healthy ones and keeps the last good table in Redis, so if discovery itself goes down, traffic keeps flowing on the cached routes. Adding an endpoint never means redeploying the gateway.",
      },
      {
        title: "Choreography instead of a distributed transaction",
        body: "Deleting a user only waits for the Users service: it deletes, publishes user.deleted and answers. Scheduling reacts by removing the user's appointments and emitting appointment.deleted, and Records reacts by removing the visits. No service coordinates the others; each one reacts to the previous event, and the data is consistent a moment later (a choreography-based saga with eventual consistency).",
      },
      {
        title: "Transactional outbox for events",
        body: "Events are written to an outbox table in the same transaction as the data change, then a queued job publishes them. A failed publish is retried and marked failed after five attempts, so an event is never lost to a broker hiccup.",
      },
      {
        title: "Denormalised data, kept fresh by events",
        body: "Scheduling stores patient and doctor names next to each appointment, so listing appointments needs no cross-service call. A user.name_updated event refreshes those copies.",
      },
      {
        title: "One error shape everywhere",
        body: "Every error carries a code, a message and a request id that follows the request through the logs of each service it touched.",
      },
    ],
    stack: ["Symfony 8", "Laravel 13", "PHP 8.4", "RabbitMQ", "Redis", "PostgreSQL", "Docker", "React 19", "TanStack Query", "Zod"],
    repos: [
      { label: "Gateway", href: `${GH}/medix-gateway-service` },
      { label: "Discovery", href: `${GH}/medix-discovery-service` },
      { label: "Users", href: `${GH}/medix-users-service` },
      { label: "Scheduling", href: `${GH}/medix-scheduling-service` },
      { label: "Records", href: `${GH}/medix-records-service` },
      { label: "Client", href: `${GH}/medix-client` },
    ],
    hero: { src: "/work/medix-hero.jpg", alt: "A doctor in a white coat walking down a clinic corridor at night, warm light spilling from the consultation rooms on each side.", position: "50% 40%" },
    cover: { src: "/work/medix.jpg", alt: "A doctor walking down a clinic corridor at night, warm light from the rooms on each side." },
  },
  {
    slug: "neurovision",
    tagline: "Vision models + MLOps",
    title: "NeuroVision",
    kind: "Brain MRI classification and detection",
    year: 2026,
    summary:
      "Four models trained on the same MRI dataset, from a CNN written from scratch to YOLOv8 detection, with an MLOps pipeline that only promotes a model when it beats the current one.",
    problem:
      "A diagnosis aid has to show where it looked, not only what it decided, and a missed tumour costs far more than a false alarm. The project compares approaches on the same data and judges them on recall and false negatives first.",
    built: [
      "A CNN from scratch, then MobileNetV2 transfer learning, then fine-tuning of its last 40 layers with BatchNorm kept frozen. Four classes: glioma, meningioma, pituitary, no tumour.",
      "YOLOv8s trained to draw a box, a class and a score on each scan, with rotation, scale, colour and mosaic augmentation.",
      "OpenCV and tf.data preprocessing with a 70/15/15 split and no leakage between sets.",
      "An Airflow DAG for prepare, train, evaluate and promote, tracked in MLflow, served through FastAPI and a Streamlit UI, trained on a Vast.ai GPU.",
    ],
    decisions: [
      {
        title: "A champion that has to be beaten",
        body: "Every run is registered in the MLflow Model Registry, but the champion alias only moves if the new model's test mAP50 is higher than the current champion's. A worse retrain can never replace a better model by accident.",
      },
      {
        title: "Recall before accuracy",
        body: "The evaluation looks at recall per class and at false negatives before overall accuracy, because a tumour scored as healthy is the expensive mistake.",
      },
    ],
    stack: ["TensorFlow / Keras", "YOLOv8", "OpenCV", "MLflow", "Airflow", "FastAPI", "Streamlit", "Vast.ai"],
    repos: [
      { label: "Classification", href: `${GH}/NeuroVision-` },
      { label: "Detection", href: `${GH}/NeuroVision-Yolo` },
    ],
    hero: { src: "/work/neurovision-hero.jpg", alt: "Brain MRI films glowing on a radiology light box in a dark room.", position: "50% 35%" },
    cover: { src: "/work/neurovision.jpg", alt: "A brain MRI film held up to a window at golden hour, the scans glowing in the sunlight." },
  },
  {
    slug: "lantern",
    tagline: "Risk model pipeline",
    title: "Lantern",
    kind: "Student mental-health risk model",
    year: 2026,
    summary:
      "A model that scores students' mental-health risk as low, medium or high from lifestyle and study data, trained and evaluated by an Airflow pipeline.",
    problem:
      "The dataset was small, unbalanced and had impossible rows, like more hours on social media than total screen time. The work was mostly making the data honest before any model could be.",
    built: [
      "Custom scikit-learn transformers: IQR and z-score outlier removers, and a fixer that swaps social-media and screen-time values when they are inverted.",
      "SMOTE inside the pipeline, so oversampling happens only on training folds.",
      "A grid search over logistic regression, random forest and decision tree with stratified 5-fold cross-validation, refit on macro F1.",
      "An Airflow DAG (load, preprocess, train, tune, evaluate), a Streamlit form that scores a student, all in Docker Compose.",
    ],
    decisions: [
      {
        title: "Reporting the weak class",
        body: "The final model reaches 75.5% accuracy and 0.755 macro F1 on held-out data. The medium-risk class stays hardest at 0.64 F1, because it borders both others. That number is reported, not hidden.",
      },
    ],
    stack: ["scikit-learn", "imbalanced-learn", "pandas", "Airflow", "Streamlit", "Docker", "uv"],
    repos: [{ label: "Repository", href: `${GH}/Lantern` }],
    hero: { src: "/work/lantern-hero.jpg", alt: "In a dark park at night, someone sets a lantern down beside a young person sitting alone on a bench, its light reaching them.", position: "46% 50%" },
    cover: { src: "/work/lantern.jpg", alt: "In a misty park at night, someone kneels and reaches out to a young person on a bench, a lantern glowing on the path beside them." },
  },
  {
    slug: "istichara",
    tagline: "Hand-built PHP framework",
    title: "Istichara",
    kind: "Legal booking API on a home-made framework",
    year: 2026,
    summary:
      "A booking and case-tracking API for lawyers and bailiffs, written in plain PHP on a small framework built for it: router, container, middleware and serializer.",
    problem:
      "The brief banned frameworks. Rather than writing everything by hand in each controller, the project first builds the few pieces a framework gives you, then uses them.",
    built: [
      "An attribute router: controllers marked #[RouteController], methods marked #[Route] with path, verbs, auth and roles.",
      "A dependency container that reads constructor types through Reflection and builds the whole graph as singletons.",
      "Authentication and authorisation middleware on JWTs, a file logger, and one error handler.",
      "A Reflection serializer that only outputs properties marked #[Preserve], walking nested objects.",
    ],
    decisions: [
      {
        title: "Attributes instead of config files",
        body: "Routes, roles and serialisation rules live next to the code they describe, so a controller can be read in one place.",
      },
    ],
    stack: ["PHP 8", "Reflection API", "PostgreSQL", "JWT", "MVC", "SOLID"],
    repos: [
      { label: "API", href: `${GH}/ISTICHARA` },
      { label: "Front end", href: `${GH}/istichara-front` },
    ],
    hero: { src: "/work/istichara-hero.jpg", alt: "A lawyer and a client facing each other across a desk in a consultation, an open case file and a calendar between them under a brass lamp.", position: "50% 40%" },
    cover: { src: "/work/istichara.jpg", alt: "An open appointment diary and a fountain pen on a lawyer's desk, a brass scale of justice behind, under a warm lamp." },
  },
];

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
