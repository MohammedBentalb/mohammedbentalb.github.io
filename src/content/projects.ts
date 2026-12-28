export type RepoLink = {
  label: string;
  href: string;
};

/** The problem in plain language: one sentence set large, a few of its words underlined by hand, then the rest. */
export type Problem = {
  lead: { before: string; marked: string; after: string };
  rest: string[];
};

/** One thing I built for the project. */
export type Piece = { name: string; body: string };

export type Decision = {
  title: string;
  body: string;
};

/** A short piece of real code from the repository, with a line on why it matters. */
export type Snippet = {
  title: string;
  body: string;
  code: { file: string; href: string; lang: "php" | "python" | "ts"; source: string };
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
  problem: Problem;
  built: Piece[];
  decisions: Decision[];
  stack: string[];
  repos: RepoLink[];
  /** Pieces of the code worth reading, shown on the project page. */
  snippets?: Snippet[];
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
    problem: {
      lead: { before: "A clinic runs on ", marked: "three kinds of data", after: " that live very different lives." },
      rest: [
        "Accounts change rarely, appointments change all day, and medical records must never be lost. Putting them in one application means one bad deploy or one slow query takes everything down.",
        "Splitting them creates the opposite problem: an action that touches all three, like deleting a user, can no longer be one database transaction. Something has to keep three databases in agreement without making the admin wait for all of them.",
      ],
    },
    built: [
      { name: "Gateway", body: "A Symfony API gateway that verifies JWTs, checks roles and permissions per route, and forwards requests, including rebuilt multipart uploads." },
      { name: "Discovery", body: "A Laravel service that knows who is alive. Each service sends a heartbeat every minute carrying its own route table; one that stays silent for 90 seconds is marked unhealthy and announced on the bus." },
      { name: "Three services", body: "Users, Scheduling and Records in Laravel, each with its own PostgreSQL database, Docker image, Nginx and Supervisor." },
      { name: "Client", body: "A React 19 client with TanStack Query, React Hook Form and Zod." },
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
    problem: {
      lead: { before: "A diagnosis aid has to show ", marked: "where it looked", after: ", not only what it decided." },
      rest: [
        "A missed tumour costs far more than a false alarm. The project compares approaches on the same data and judges them on recall and false negatives first.",
      ],
    },
    built: [
      { name: "Classifiers", body: "A CNN from scratch, then MobileNetV2 transfer learning, then fine-tuning of its last 40 layers with BatchNorm kept frozen. Four classes: glioma, meningioma, pituitary, no tumour." },
      { name: "Detector", body: "YOLOv8s trained to draw a box, a class and a score on each scan, with rotation, scale, colour and mosaic augmentation." },
      { name: "Data", body: "OpenCV and tf.data preprocessing with a 70/15/15 split and no leakage between sets." },
      { name: "Pipeline", body: "An Airflow DAG for prepare, train, evaluate and promote, tracked in MLflow, served through FastAPI and a Streamlit UI, trained on a Vast.ai GPU." },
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
    problem: {
      lead: { before: "Real survey data is ", marked: "rarely clean", after: "." },
      rest: [
        "A few classes dominate, some rows are extreme, and some contradict themselves, with values recorded in the wrong columns.",
        "A model trained on that learns the noise, so most of the work went into cleaning and balancing the data in a way that runs the same every time.",
      ],
    },
    built: [
      { name: "Cleaning", body: "Reusable scikit-learn steps inside the pipeline: two outlier filters, one on the interquartile range and one on z-scores, and a consistency check that repairs rows where related values were swapped." },
      { name: "Balancing", body: "SMOTE on the training folds only, so the data used for scoring never contains synthetic rows." },
      { name: "Comparison", body: "Logistic regression, random forest and decision tree, tuned with a grid search and stratified 5-fold cross-validation, and chosen on macro F1 so every class counts the same." },
      { name: "Pipeline", body: "An Airflow pipeline that loads, cleans, trains, tunes and evaluates in one run, and a Streamlit form that scores a new student, all packaged with Docker Compose." },
    ],
    decisions: [
      {
        title: "Reporting the weak class",
        body: "The final model reaches 75.5% accuracy and 0.755 macro F1 on held-out data. The medium-risk class stays hardest at 0.64 F1, because it borders both others. That number is reported, not hidden.",
      },
    ],
    stack: ["scikit-learn", "imbalanced-learn", "pandas", "Airflow", "Streamlit", "Docker", "uv"],
    repos: [{ label: "Repository", href: `${GH}/Lantern` }],
    snippets: [
      {
        title: "Cleaning as a pipeline step",
        body: "The outlier filter learns its limits on the training data only, then applies the same limits everywhere else. Written as a scikit-learn estimator, it slots into any pipeline and can never peek at the test set.",
        code: {
          file: "src/brief_croise_1/transformers.py",
          href: `${GH}/Lantern/blob/main/src/brief_croise_1/transformers.py`,
          lang: "python",
          source: `class IQROutliersRemover(BaseEstimator):
    def fit(self, x, y):
        cols = list(x.select_dtypes(include='number').columns)
        Q1, Q3 = x[cols].quantile(0.25), x[cols].quantile(0.75)
        IQR = Q3 - Q1
        self.cols = cols
        self._min_edge = Q1 - 1.5 * IQR
        self._max_edge = Q3 + 1.5 * IQR
        return self

    def transform(self, x, y):
        outliers = (x[self.cols] > self._max_edge) | (x[self.cols] < self._min_edge)
        retain = ~outliers.any(axis=1)
        return x[retain], y[retain]`,
        },
      },
      {
        title: "Repairing rows that contradict themselves",
        body: "A part can never be bigger than its whole. When a row says otherwise, the two values were entered in each other's columns, so they are swapped back instead of the row being thrown away.",
        code: {
          file: "src/brief_croise_1/transformers.py",
          href: `${GH}/Lantern/blob/main/src/brief_croise_1/transformers.py`,
          lang: "python",
          source: `class SocialMediaScreenFixer(BaseEstimator, TransformerMixin):
    def transform(self, x):
        x = x.copy()
        flipped = x['Social_Media_Hours'] > x['Screen_Time_Hours']
        x.loc[flipped, ['Social_Media_Hours', 'Screen_Time_Hours']] = (
            x.loc[flipped, ['Screen_Time_Hours', 'Social_Media_Hours']].values
        )
        return x`,
        },
      },
      {
        title: "Balancing only where it is safe",
        body: "SMOTE sits inside the pipeline, so the grid search re-runs it on each training fold and the validation fold stays real. The winner is picked on macro F1, where the rare high-risk class weighs as much as the common one.",
        code: {
          file: "src/brief_croise_1/train.py",
          href: `${GH}/Lantern/blob/main/src/brief_croise_1/train.py`,
          lang: "python",
          source: `def build_pipeline(model, random_state=RANDOM_STATE):
    return Pipeline([
        ('preprocessing', get_preprocessing_pipeline()),
        ('smote', SMOTE(random_state=random_state, k_neighbors=4)),
        ('model', model),
    ])

search = GridSearchCV(
    pipeline, param_grid=grid, scoring=scoring, refit='f1',
    cv=StratifiedKFold(cv, shuffle=True, random_state=random_state),
    n_jobs=-1,
)`,
        },
      },
    ],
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
    problem: {
      lead: { before: "The brief ", marked: "banned frameworks", after: ", so I built the few pieces one gives you." },
      rest: [
        "Rather than writing everything by hand in each controller, the project first builds those pieces, then uses them for the booking and the case tracking.",
      ],
    },
    built: [
      { name: "Router", body: "Controllers marked #[RouteController], methods marked #[Route] with path, verbs, auth and roles." },
      { name: "Container", body: "Reads constructor types through Reflection and builds the whole graph as singletons." },
      { name: "Middleware", body: "Authentication and authorisation on JWTs, a file logger, and one error handler." },
      { name: "Serializer", body: "Built on Reflection too: it only outputs properties marked #[Preserve], walking nested objects." },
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
