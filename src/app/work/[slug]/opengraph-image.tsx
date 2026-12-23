import { ogSize, renderOg } from "@/lib/og";
import { getProject, projects } from "@/content/projects";

export const size = ogSize;
export const contentType = "image/png";
export const alt = "Project by Mohammed Bentalb";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  return renderOg({ title: project?.title ?? "Work", subtitle: project?.kind ?? "" });
}
