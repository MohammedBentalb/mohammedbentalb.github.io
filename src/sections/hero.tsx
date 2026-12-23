"use client";

import Image from "next/image";
import Link from "@/components/transition/transition-link";
import { useRef } from "react";
import { m, useScroll, useTransform } from "motion/react";

import { ArrowRight } from "@/components/brand-mark";
import { site } from "@/content/site";

/*
  A floating island above the clouds, shown edge to edge with only the bottom corners rounded.
  There is a morning version for the light theme and a dusk version for the dark theme;
  switching themes cross-fades between them. Two soft shades keep the nav and the copy readable.
*/
export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "14%"]);
  const copyY = useTransform(scrollYProgress, [0, 1], ["0%", "-25%"]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  return (
    <section ref={ref} aria-labelledby="hero-title" data-hero="home">
      <div className="relative isolate flex min-h-svh flex-col overflow-hidden rounded-b-[2rem] bg-[#e9e2d6] text-[#161112] dark:bg-[#0e1013] dark:text-[#f1ece4]">
        <m.div style={{ y: bgY }} className="absolute inset-0 -z-20 scale-[1.06]">
          <Image
            src="/hero-bg-light.jpg"
            alt=""
            fill
            priority
            quality={92}
            sizes="100vw"
            className="object-cover object-[50%_45%] transition-opacity duration-700 dark:opacity-0"
          />
          <Image
            src="/hero-bg.jpg"
            alt=""
            fill
            priority
            quality={92}
            sizes="100vw"
            className="object-cover object-[50%_45%] opacity-0 transition-opacity duration-700 dark:opacity-100"
          />
        </m.div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-b from-[#f1ece4]/55 to-transparent dark:from-black/45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[45%] bg-gradient-to-t from-[#f1ece4]/80 to-transparent dark:from-black/60"
        />

        <m.div style={{ y: copyY, opacity: copyOpacity }} className="mt-auto px-5 pb-8 md:px-10 md:pb-12">
          <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-end [&>*]:min-w-0">
            <h1 id="hero-title" className="hero-line hero-headline">
              Systems that scale,
              <br />
              models that see.
              <span className="sr-only"> {site.name}, {site.role}</span>
            </h1>
            <div className="hero-line [animation-delay:0.15s]">
              <p className="text-[0.95rem] leading-snug opacity-85">
                I&apos;m <span className="font-medium">Mohammed Bentalb</span>, a full-stack and AI developer from Morocco. I design the
                systems, build the interfaces and train the models that run inside them.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-4">
                <Link
                  href="#work"
                  className="group inline-flex h-12 items-center gap-4 rounded-full bg-[#161112] pl-6 pr-1.5 font-medium text-[#f1ece4] transition-colors hover:bg-[#8e2433] dark:bg-[#f1ece4] dark:text-[#161112] dark:hover:bg-white"
                >
                  See the work
                  <span className="flex size-9 items-center justify-center rounded-full bg-[#f1ece4] text-[#161112] transition-transform dark:bg-[#161112] dark:text-[#f1ece4] duration-300 group-hover:translate-x-0.5">
                    <ArrowRight />
                  </span>
                </Link>
                <Link href="#cv" className="text-sm underline decoration-current/40 underline-offset-4 hover:decoration-current">
                  Get my CV
                </Link>
              </div>
            </div>
          </div>
        </m.div>
      </div>
    </section>
  );
}
