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
  phone: { display: "+212 700 927 185", tel: "+212700927185", whatsapp: "https://wa.me/212700927185" },
  cvPath: "/Mohammed-Bentalb-CV-EN.pdf",
  /** The CV in each language; the English one is the default across the site. */
  cv: {
    en: { path: "/Mohammed-Bentalb-CV-EN.pdf", file: "Mohammed-Bentalb-CV-EN.pdf", label: "English", size: "250 KB" },
    fr: { path: "/Mohammed-Bentalb-CV.pdf", file: "Mohammed-Bentalb-CV-FR.pdf", label: "Français", size: "253 KB" },
  },
  description:
    "Mohammed Bentalb is a full-stack and AI developer in Morocco. He builds Laravel, Symfony and React platforms, event-driven microservices, and the computer-vision and ML pipelines that run inside them.",
  socials: {
    github: "https://github.com/MohammedBentalb",
    linkedin: "https://www.linkedin.com/in/mohammed-bentalb-947835255/",
  },
} as const;
