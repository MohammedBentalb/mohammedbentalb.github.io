type Pattern = {
  id: string;
  name: string;
  /** The running text around the drawing and the name. */
  lead: string;
  tail: string;
  note: string;
  problem: string;
  does: string;
  skip: string;
};

export const patterns: Pattern[] = [
  {
    id: "repository",
    name: "Repository",
    lead: "My data stays behind a",
    tail: ".",
    note: "Ask the drawer, not the whole cabinet.",
    problem: "Database queries are spread all over the business code.",
    does: "It puts data access behind one small class with clear method names.",
    skip: "Simple CRUD, where the ORM already says it clearly.",
  },
  {
    id: "strategy",
    name: "Strategy",
    lead: "When a job has several ways, each one is a",
    tail: ".",
    note: "Same lock, and I choose the key.",
    problem: "One task can be done in several ways, chosen while the app runs.",
    does: "Each way gets its own class with the same method, and I pick one.",
    skip: "There are only two ways, and both fit in one line.",
  },
  {
    id: "factory",
    name: "Factory",
    lead: "A",
    tail: "builds what is hard to build,",
    note: "I ask for a tile, never for the clay.",
    problem: "Creating an object takes steps that callers should not know about.",
    does: "One place builds the object and gives it back ready to use.",
    skip: "A normal constructor call already does the job.",
  },
  {
    id: "observer",
    name: "Observer",
    lead: "an",
    tail: "listens for news,",
    note: "It rings once, and each one does its own thing.",
    problem: "One event must start several reactions that have little in common.",
    does: "The event is announced once, and each listener reacts on its own.",
    skip: "The steps must run in order. Then I call them directly.",
  },
  {
    id: "adapter",
    name: "Adapter",
    lead: "and an",
    tail: "translates for outsiders.",
    note: "Two pins, three holes, no drama.",
    problem: "An outside service speaks a different language from my app.",
    does: "A thin class translates its calls and data into the shape I use.",
    skip: "I call it once, in one place, for something small.",
  },
  {
    id: "decorator",
    name: "Decorator",
    lead: "A",
    tail: "adds one layer,",
    note: "Same shape outside, one layer more.",
    problem: "Logging, auth and rate limits are repeated around many handlers.",
    does: "It wraps a handler with one extra step and keeps the same interface.",
    skip: "The layers get so deep that a request is hard to follow.",
  },
  {
    id: "singleton",
    name: "Singleton",
    lead: "a",
    tail: "stays alone,",
    note: "Everybody drinks from the same fountain.",
    problem: "Something expensive, like a connection pool, should exist once per process.",
    does: "It shares one instance. I let the container manage it and pass it in.",
    skip: "It would hold data about one user, or make tests affect each other.",
  },
  {
    id: "breaker",
    name: "Circuit breaker",
    lead: "and a",
    tail: "knows to stop.",
    note: "Three failures, a pause, then one careful try.",
    problem: "A service I depend on is down, and my requests pile up waiting.",
    does: "After several failures it stops calling for a while, then tries again carefully.",
    skip: "The call is local, or a timeout with one retry is enough.",
  },
];
