import { SITE_URL, site } from "@/content/site";
import type { Project } from "@/content/projects";

export function personJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.name,
    url: SITE_URL,
    email: `mailto:${site.email}`,
    jobTitle: site.role,
    address: { "@type": "PostalAddress", addressLocality: "Marrakech", addressCountry: "MA" },
    alumniOf: [
      { "@type": "EducationalOrganization", name: "YouCode (UM6P & Simplon)" },
      { "@type": "EducationalOrganization", name: "Group Institute Excel, Marrakech" },
    ],
    knowsAbout: ["Laravel", "Symfony", "React", "TypeScript", "Microservices", "RabbitMQ", "Computer vision", "YOLOv8", "MLOps", "Airflow", "MLflow"],
    knowsLanguage: ["ar", "en", "fr"],
    sameAs: [site.socials.github, site.socials.linkedin],
    telephone: site.phone.tel,
  };
}

export function projectJsonLd(project: Project) {
  const { lead, rest } = project.problem;
  return {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    headline: project.summary,
    description: [lead.before + lead.marked + lead.after, ...rest].join(" "),
    url: `${SITE_URL}/work/${project.slug}`,
    image: `${SITE_URL}${project.cover.src}`,
    dateCreated: String(project.year),
    keywords: project.stack.join(", "),
    author: { "@type": "Person", name: site.name, url: SITE_URL },
    codeRepository: project.repos[0]?.href,
  };
}
