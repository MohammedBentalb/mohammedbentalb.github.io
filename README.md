# Mohammed Bentalb, portfolio (v2: oxblood)

Next.js 16 (App Router, static export), Tailwind CSS 4, shadcn/ui, Motion, Lenis.
The whole site is static: `npm run build` writes it to `out/`, and GitHub Pages serves it.

Live at https://mohammedbentalb.github.io

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build       # static site in out/
npx serve out       # preview the build
```

## Deploy (GitHub Pages)

Every push to `main` runs `.github/workflows/deploy.yml`: install, lint, type-check, build, publish.

1. In the repo on GitHub: Settings, Pages, Source: **GitHub Actions** (once).
2. Push to `main`. The Actions tab shows the run; the site updates when it finishes.

`NEXT_PUBLIC_SITE_URL` is set by the workflow from the Pages address. If you add your own domain later,
set it under Settings, Pages, Custom domain, and the next deploy picks it up.

## Photos

- Hero: `public/hero-bg.jpg` (dusk, dark mode) and `public/hero-bg-light.jpg` (morning, light mode).
- Share cards: `public/og/*.png` (1200 x 630), one for the home page and one per case study.
- Project cards: `public/work/<slug>.jpg` (portrait 3:4, about 1200 x 1600). A project can also set `banner`
  for a different wide image on its case-study page.
- CV: `public/Mohammed-Bentalb-CV.pdf`. The CV section lists what it covers; edit that list in `src/sections/cv-download.tsx`.
- NeuroVision: `neurovision.jpg` is the card, `neurovision-banner.jpg` the case-page banner, `neurovision-scan.jpg` the clean MRI used by the scan demo.

## Page transitions

- `src/components/transition/` holds the curtain transition, the first-visit preloader and `TransitionLink`.
- Use `TransitionLink` (imported as `Link`) for internal links; same-page hash links scroll normally.
- The preloader shows once per browser session. Both are skipped when the visitor prefers reduced motion,
  and a CSS failsafe uncovers the page after 6 s if JavaScript never runs.

## Where things live

```
src/
  app/                 routes, metadata, sitemap.ts, robots.ts, manifest.ts
    globals.css        only the list of the global styles, in order
    styles/            one file per subject: theme, header, hero, case-hero...
    projects/          the all-projects page (content in content/archive.ts)
    how-i-think/       the page about how I work
    work/[slug]/       one static case-study page per project
  content/             ALL the text and its types: site.ts (you), projects.ts, archive.ts, experience.ts
    think/             the text of "How I think", one file per section
  sections/            page sections; one folder per interactive project piece
    medix/             medix-flows.ts (diagram data + scenarios) and the component
    think/             "How I think": one folder per section, with its component, its styles and its helpers
      kit/             what those sections share: the title, the choice buttons
  components/
    ui/                shadcn/ui components (button, sonner)
    layout/            header, phone menu, footer, theme toggle
    brand-mark.tsx     the arrow icon
  lib/                 utils, JSON-LD, use-arrive.ts (how a part comes in when it is scrolled to)
  fonts/               self-hosted fonts: Archivo (expanded, display), Instrument Sans, JetBrains Mono
```

To add a project: add an entry to `src/content/projects.ts`, a cover in `public/work/`, and (optionally) an
interactive piece registered in `src/sections/project-showcase.tsx`.

## Notes

- shadcn components were added by hand (the registry was unreachable when this was built). `components.json`
  is in place, so `npx shadcn@latest add <component>` works normally from your machine.
- Colors are CSS variables in `src/app/styles/theme.css`. Light and dark each have their own set.
- Motion respects the OS "reduce motion" setting everywhere.
