import { MedixArchitecture } from "@/sections/medix/medix-architecture";

// One interactive piece per project, shared by the home page and the case-study pages.
const showcases: Record<string, React.ComponentType> = {
  medix: MedixArchitecture,
};

export function ProjectShowcase({ slug }: { slug: string }) {
  const Showcase = showcases[slug];
  return Showcase ? <Showcase /> : null;
}
