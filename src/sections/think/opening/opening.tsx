"use client";

import Image from "next/image";

import { ArrowRight } from "@/components/brand-mark";
import Link from "@/components/transition/transition-link";

import "./opening.css";

/*
  The opening: four windows that unfold from the point where they meet, like the project windows at home.
  The two tags on the photo point at what is drawn there, and lead to the section about it.
*/

/** In percent of the photo itself, so the tags stay on the drawing at every size. */
const tags = [
  { href: "#system", at: { x: 45.8, y: 62.5 }, name: "The system", line: "six parts, one request" },
  { href: "#scale", at: { x: 77, y: 58 }, name: "The traffic", line: "100 to 10 million users" },
];

export function Opening() {
  return (
    <header className="opening">
      <div className="opening-title">
        <h1>
          <span className="sr-only">How I think: </span>
          <span className="opening-row">
            <span>Think</span>
            <svg aria-hidden="true" viewBox="0 0 200 24" preserveAspectRatio="none" className="opening-arrow">
              <path d="M0 12H198" vectorEffect="non-scaling-stroke" pathLength={1} />
            </svg>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="opening-head">
              <path d="M8 3l10 9-10 9" />
            </svg>
          </span>
          <span className="opening-row">twice,</span>
          <span className="opening-row">type once</span>
        </h1>
        <p>
          Before I write code I draw the system: who uses it, what must never break, and where the time goes. This page shows how I work,
          step by step.
        </p>
        <div aria-hidden="true" className="opening-stamp">
          <svg viewBox="0 0 120 120">
            <defs>
              <path id="opening-circle" d="M60 60m-47 0a47 47 0 1 1 94 0a47 47 0 1 1 -94 0" />
            </defs>
            <text>
              <textPath href="#opening-circle" textLength="289" lengthAdjust="spacing">
                How I think &#8226; How I build &#8226; How I choose &#8226;{" "}
              </textPath>
            </text>
          </svg>
          <svg viewBox="0 0 100 100" aria-hidden="true" className="opening-rings">
            <circle cx="50" cy="50" r="46" />
            <circle cx="50" cy="50" r="29" />
            <circle cx="50" cy="50" r="9" />
          </svg>
        </div>
      </div>

      <div className="opening-photo">
        <div className="opening-plan">
          <Image
            src="/think/plan.jpg"
            alt="A desk seen from above: a sheet of paper with a hand-drawn system plan of services, a database, a queue and a cloud, a brass pencil on it, and a laptop waiting behind."
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          {tags.map((tag) => (
            <Link key={tag.href} href={tag.href} className="opening-tag" style={{ left: `${tag.at.x}%`, top: `${tag.at.y}%` }}>
              <span aria-hidden="true" className="opening-dot" />
              <span className="opening-card think-key">
                <span>{tag.name}</span>
                <span>{tag.line}</span>
              </span>
            </Link>
          ))}
        </div>
        <div className="opening-actions">
          <Link href="#questions" className="opening-pill think-key" data-on="true">
            Start reading
            <ArrowRight className="rotate-90" />
          </Link>
          <Link href="/#contact" className="opening-pill think-key">
            Talk to me
            <ArrowRight />
          </Link>
        </div>
      </div>

      <Link href="#principles" className="opening-tile" data-tile="rules">
        <Image src="/think/review.jpg" alt="A printed function with one line circled in red pencil and a tick in the margin." fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
        <span className="think-key">
          The rules I respect
          <ArrowRight className="rotate-90" />
        </span>
      </Link>
      <Link href="#patterns" className="opening-tile" data-tile="joints">
        <Image src="/think/modules.jpg" alt="Ivory blocks that plug into each other, with one red block sliding into its slot." fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
        <span className="think-key">
          How the pieces fit
          <ArrowRight className="rotate-90" />
        </span>
      </Link>
    </header>
  );
}
