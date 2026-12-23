import { MedixArchitecture } from "@/sections/medix/medix-architecture";
import { NeuroVisionShowcase } from "@/sections/neurovision/neurovision";
import { LanternPipeline } from "@/sections/lantern/lantern-pipeline";
import { IsticharaPeek } from "@/sections/istichara/istichara-peek";

// One interactive piece per project, shared by the home page and the case-study pages.
const showcases: Record<string, React.ComponentType> = {
  medix: MedixArchitecture,
  neurovision: NeuroVisionShowcase,
  lantern: LanternPipeline,
  istichara: IsticharaPeek,
};

// NeuroVision is always shown dark, whatever the site theme: it is the cinematic chapter.
export const darkProjects = new Set(["neurovision"]);

export function ProjectShowcase({ slug }: { slug: string }) {
  const Showcase = showcases[slug];
  return Showcase ? <Showcase /> : null;
}
