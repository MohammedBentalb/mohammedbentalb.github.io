export type ExperienceEntry = {
  period: string;
  title: string;
  place: string;
  body: string;
};

export const experience: ExperienceEntry[] = [
  {
    period: "May – Jul 2026",
    title: "Full-stack developer intern",
    place: "Palace Agency",
    body: "Co-built a multi-tenant e-commerce SaaS in Laravel, React, TypeScript and Inertia. I wired the WhatsApp Cloud API through asynchronous webhooks and fault-tolerant queues with live updates over Pusher, and built the subscription system: inherited roles, usage limits and middleware access control.",
  },
  {
    period: "2025 – now",
    title: "Full-stack & AI developer programme",
    place: "YouCode, UM6P & Simplon, Youssoufia",
    body: "Two years of project-based training. More than twenty projects shipped, from plain PHP and C to microservices, MLOps and NLP.",
  },
  {
    period: "2021 – 2023",
    title: "Multimedia development technician",
    place: "Group Institute Excel, Marrakech",
    body: "Diploma in multimedia development: web, interface design and visual production.",
  },
];
