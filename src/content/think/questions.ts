type Answer = { label: string; writes: string };

/** `lift` is how far the second answer moves its stop. Hills stay hills and valleys stay valleys, so the line never goes flat. */
export const questions: {
  ask: string;
  why: string;
  answers: [Answer, Answer];
  rest: number;
  lift: number;
}[] = [
  {
    ask: "Who will use this, and where?",
    why: "A phone on a slow network needs a different app from an office screen.",
    answers: [
      { label: "On a phone", writes: "build light pages for a weak signal," },
      {
        label: "At a desk",
        writes: "build wide screens for long days,",
      },
    ],
    rest: 60,
    lift: 24,
  },
  {
    ask: "What must never break?",
    why: "Money, logins and saved data get my care first. The rest can fail softly.",
    answers: [
      { label: "Payments", writes: "give every payment an idempotency key," },
      {
        label: "Nothing big",
        writes: "let small parts fail politely,",
      },
    ],
    rest: 38,
    lift: -22,
  },
  {
    ask: "How much traffic, and how much data?",
    why: "Rough numbers tell me which parts I need, and which parts I can leave out.",
    answers: [
      { label: "A few people", writes: "run the app on one good server," },
      {
        label: "A crowd",
        writes: "run several copies of the app behind a load balancer,",
      },
    ],
    rest: 94,
    lift: -26,
  },
  {
    ask: "How fast must it feel?",
    why: "I set a time budget early, because speed is hard to add at the end.",
    answers: [
      { label: "Instant", writes: "keep server answers under 100 ms," },
      {
        label: "A second is fine",
        writes: "read straight from an indexed database,",
      },
    ],
    rest: 42,
    lift: -22,
  },
  {
    ask: "What is the smallest version worth shipping?",
    why: "Real users teach me more in one week than my guesses do in a month.",
    answers: [
      { label: "One screen", writes: "and ship one useful screen first." },
      {
        label: "One full path",
        writes: "and ship one path that works end to end.",
      },
    ],
    rest: 74,
    lift: 24,
  },
];
