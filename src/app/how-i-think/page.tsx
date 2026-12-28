import type { Metadata } from "next";

import { Toaster } from "@/components/ui/sonner";
import { SITE_URL, site } from "@/content/site";
import { Closing } from "@/sections/think/closing/closing";
import { Heavy } from "@/sections/think/heavy/heavy";
import { Layers } from "@/sections/think/layers/layers";
import { Memory } from "@/sections/think/memory/memory";
import { Opening } from "@/sections/think/opening/opening";
import { Patterns } from "@/sections/think/patterns/patterns";
import { Principles } from "@/sections/think/principles/principles";
import { Proof } from "@/sections/think/proof/proof";
import { Questions } from "@/sections/think/questions/questions";
import { Scale } from "@/sections/think/scale/scale";
import { System } from "@/sections/think/system/system";

const description =
  "How Mohammed Bentalb builds an app: principles, design patterns, code layers, memory use and system design that fits the traffic.";

export const metadata: Metadata = {
  title: "How I think",
  description,
  alternates: { canonical: "/how-i-think" },
  openGraph: {
    type: "article",
    url: "/how-i-think",
    title: `How I think, by ${site.name}`,
    description,
    images: [{ url: "/og/how-i-think.jpg", width: 1200, height: 630, alt: "How I think: think twice, type once" }],
  },
  twitter: { card: "summary_large_image", images: ["/og/how-i-think.jpg"] },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "How I think",
  description,
  url: `${SITE_URL}/how-i-think`,
  image: `${SITE_URL}/og/how-i-think.jpg`,
  author: { "@type": "Person", name: site.name, url: SITE_URL },
};

export default function HowIThinkPage() {
  return (
    <article className="think">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Opening />
      <Questions />
      <Principles />
      <Patterns />
      <Layers />
      <System />
      <Scale />
      <Memory />
      <Heavy />
      <Proof />
      <Closing />
      <Toaster offset={{ bottom: 28 }} mobileOffset={{ bottom: 16 }} />
    </article>
  );
}
