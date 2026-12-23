"use client";

import { toast } from "sonner";

import { ArrowRight } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";
import { Toaster } from "@/components/ui/sonner";
import { site } from "@/content/site";

export function Contact() {
  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(site.email);
      toast("Email address copied");
    } catch {
      toast("Copy blocked by the browser. The address is " + site.email);
    }
  }

  return (
    <section id="contact" aria-labelledby="contact-title" className="p-2 md:p-3">
      <div data-anchor className="relative overflow-hidden rounded-2xl bg-[#8e2433] px-5 py-20 text-[#f1ece4] md:px-10 md:py-28">
        <div className="relative mx-auto max-w-[1440px]">
          <h2 id="contact-title" className="font-display text-[10.5vw] uppercase leading-[0.9] md:text-[min(7.4vw,7.4rem)]">
            Let&apos;s build
            <span className="flex items-center gap-[0.2em]">
              <ArrowRight className="size-[0.75em]" />
              something real
            </span>
          </h2>
          <div className="mt-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="max-w-[44ch] text-lg leading-relaxed">
                A product to build, a team to join or a question about my work: write to me. I answer every message, usually within a day.
              </p>
              <p className="mt-3 font-medium">{site.email}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg" className="bg-[#161112] text-[#f1ece4] hover:bg-[#f1ece4] hover:text-[#161112]">
                <a href={`mailto:${site.email}`}>
                  Email me
                  <ArrowRight />
                </a>
              </Button>
              <Button size="lg" variant="cream" onClick={copyEmail}>
                Copy address
              </Button>
              <Button asChild size="lg" variant="cream">
                <a href={site.socials.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
      <Toaster />
    </section>
  );
}
