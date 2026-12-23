// Single source of truth for personal details. Change SITE_URL if the site moves to its own domain.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mohammedbentalb.github.io";

/** Bump when content changes; used as lastModified in the sitemap. */
export const CONTENT_UPDATED = "2026-12-22";

export const site = {
  name: "Mohammed Bentalb",
  shortName: "Bentalb",
  role: "Full-stack & AI developer",
  location: "Youssoufia, Morocco",
  timezone: "Africa/Casablanca",
  email: "mohammedbentalb0@gmail.com",
  cvPath: "/Mohammed-Bentalb-CV.pdf",
  description:
    "Mohammed Bentalb is a full-stack and AI developer in Morocco. He builds Laravel, Symfony and React platforms, event-driven microservices, and the computer-vision and ML pipelines that run inside them.",
  socials: {
    github: "https://github.com/MohammedBentalb",
    linkedin: "https://www.linkedin.com/in/mohammed-bentalb",
  },
} as const;
