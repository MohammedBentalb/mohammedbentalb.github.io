# Mohammed Bentalb, portfolio (v2: oxblood)

Next.js 16 (App Router, Cache Components), Tailwind CSS 4, shadcn/ui, Motion, Lenis.
Every page is prerendered at build time; the only server-rendered routes are the Open Graph images.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

## Deploy (Vercel)

1. Push the repo to GitHub and import it in Vercel. No settings needed.
2. In Vercel, under Project, Settings, Environment Variables, set `NEXT_PUBLIC_SITE_URL` to your final URL
   (for example `https://bentalb.dev`). It feeds canonical URLs, the sitemap, robots.txt and JSON-LD.
   Without it, `https://mohammed-bentalb.vercel.app` is used.

## Photos

- Hero: `public/hero-bg.jpg`, a 3840 px master. Next.js serves smaller sizes; the hero asks for quality 92
  (allowed in `next.config.ts` under `images.qualities`).
- Project cards: `public/work/<slug>.jpg` (portrait 3:4, about 1200 x 1600). A project can also set `banner`
  for a different wide image on its case-study page.
- CV: `public/Mohammed-Bentalb-CV.pdf`. The CV section lists what it covers; edit that list in `src/sections/cv-download.tsx`.
- NeuroVision: `neurovision.jpg` is the card, `neurovision-banner.jpg` the case-page banner, `neurovision-scan.jpg` the clean MRI used by the scan demo.
- If an old image keeps showing in dev after a swap, delete `.next/cache/images`.

## Page transitions

- `src/components/transition/` holds the curtain transition, the first-visit preloader and `TransitionLink`.
- Use `TransitionLink` (imported as `Link`) for internal links; same-page hash links scroll normally.
- The preloader shows once per browser session. Both are skipped when the visitor prefers reduced motion,
  and a CSS failsafe uncovers the page after 6 s if JavaScript never runs.

## Where things live

```
src/
  app/                 routes, metadata, sitemap.ts, robots.ts, manifest.ts, OG images
    work/[slug]/       one static case-study page per project
  content/             ALL the text: site.ts (you), projects.ts, experience.ts
  sections/            page sections; one folder per interactive project piece
    medix/             medix-flows.ts (diagram data + scenarios) and the component
  components/
    ui/                shadcn/ui components (button, tooltip, sonner)
    layout/            header, footer, theme toggle
    brand-mark.tsx     the arrow icon
  lib/                 utils, JSON-LD, OG renderer
  fonts/               self-hosted fonts: Archivo (expanded, display), Instrument Sans, JetBrains Mono
```

To add a project: add an entry to `src/content/projects.ts`, a cover in `public/work/`, and (optionally) an
interactive piece registered in `src/sections/project-showcase.tsx`.

## Notes

- shadcn components were added by hand (the registry was unreachable when this was built). `components.json`
  is in place, so `npx shadcn@latest add <component>` works normally from your machine.
- Colors are CSS variables in `src/app/globals.css`. Light and dark each have their own set.
- Motion respects the OS "reduce motion" setting everywhere.
