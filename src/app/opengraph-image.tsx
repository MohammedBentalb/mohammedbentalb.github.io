import { ogSize, renderOg } from "@/lib/og";
import { site } from "@/content/site";

export const alt = `${site.name}, ${site.role}`;
export const size = ogSize;
export const contentType = "image/png";

export default async function Image() {
  return renderOg({ title: "Bentalb", subtitle: "Full-stack & AI developer. Web platforms end to end, and the models inside them." });
}
