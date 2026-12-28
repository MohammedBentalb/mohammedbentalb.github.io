export const stages = [
  {
    from: 100,
    mark: "",
    title: "One good server",
    add: "One app, one database, good indexes, daily backups.",
    why: "At this size one normal server has time to spare. Good queries matter more than more machines.",
    notYet: "No cache, no extra servers, no microservices.",
    note: "one server. leave it alone.",
  },
  {
    from: 43_200,
    mark: "cache",
    title: "Add a cache",
    add: "A Redis cache for the reads that repeat most.",
    why: "The database can often still cope here. I add the cache when I measure the same heavy reads again and again.",
    notYet: "No replica, no second app server.",
    note: "it repeats itself. keep the answers close.",
  },
  {
    from: 172_800,
    mark: "queue",
    title: "Add a queue and workers",
    add: "A queue and workers for mail, files, reports and outside calls.",
    why: "Slow jobs hold web processes that quick requests need. Moving them out keeps the peak smooth.",
    notYet: "No splitting of the database, no separate services.",
    note: "slow work moves to the background.",
  },
  {
    from: 864_000,
    mark: "copies",
    title: "Add copies",
    add: "Several app instances behind a load balancer, plus a read replica.",
    why: "One app server is now short of CPU, and its failure would stop everyone. More app copies fix both. The replica takes reads away from the primary.",
    notYet: "No sharding. One primary database still takes every write.",
    note: "several copies, so one can fail.",
  },
  {
    from: 4_320_000,
    mark: "partitions",
    title: "Split only what hurts",
    add: "Partitions for the biggest tables, and a separate service for the hottest part.",
    why: "Terabytes of new rows slow down indexes, cleanup and backups. Smaller pieces keep that work short.",
    notYet: "No split for parts that are still calm.",
    note: "split the data last. it hurts.",
  },
];

export const counted =
  "These are planning numbers. I start with them, then I measure and correct them. I assume 20 requests per user a day, a peak of 5 times the average, 90% reads, 10 KB per answer, 1 KB per new row, 20 ms of CPU per request, and a cache for the hottest 20% of a day of reads.";
export const exception =
  "If one task takes seconds, I add the queue at stage 1. Slow work decides that, and traffic has little to do with it.";
