"use client";

import { toast } from "sonner";

import { Arrive } from "@/components/arrive";
import { ArrowRight } from "@/components/brand-mark";
import { ChangingNote } from "@/components/changing-note";
import { ContourField } from "@/components/contour-field";
import { RisingLine } from "@/components/rising-line";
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
      <div data-anchor className="relative overflow-hidden rounded-2xl bg-[#8e2433] px-5 dark:bg-[linear-gradient(135deg,#5c1b26,#3e1219)] py-20 text-[#f1ece4] md:px-10 md:py-28">
        <ContourField />
        <Arrive className="reveal relative mx-auto max-w-[1440px]">
          <ChangingNote className="absolute bottom-full right-1 mb-5 md:mb-6" />
          <h2 id="contact-title" className="font-display text-[10.5vw] uppercase leading-[0.9] md:text-[min(7.4vw,7.4rem)]">
            <RisingLine>Let&apos;s build</RisingLine>{" "}
            <RisingLine index={1} className="flex items-center gap-[0.2em]">
              <ArrowRight className="size-[0.75em]" />
              something real
            </RisingLine>
          </h2>
          <div className="mt-12 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <div className="rise-late">
              <p className="max-w-[44ch] text-lg leading-relaxed">
                A product to build, a team to join or a question about my work: write to me. I answer every message, usually within a day.
              </p>
              <p className="mt-3 flex flex-wrap gap-x-6 gap-y-1 font-medium">
                <a href={`mailto:${site.email}`} className="underline-offset-4 hover:underline">
                  {site.email}
                </a>
                <a href={`tel:${site.phone.tel}`} className="tabular-nums underline-offset-4 hover:underline">
                  {site.phone.display}
                </a>
              </p>
            </div>
            <div className="contact-ways flex flex-wrap gap-3">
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
                <a href={site.phone.whatsapp} target="_blank" rel="noreferrer">
                  WhatsApp
                </a>
              </Button>
              <Button asChild size="lg" variant="cream">
                <a href={site.socials.linkedin} target="_blank" rel="noreferrer">
                  LinkedIn
                </a>
              </Button>
            </div>
          </div>
        </Arrive>
      </div>
      <Toaster />
    </section>
  );
}
