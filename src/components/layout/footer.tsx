import { LocalTime } from "@/components/layout/local-time";
import Link from "@/components/transition/transition-link";
import { site } from "@/content/site";

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-8 text-sm text-ink-soft md:flex-row md:items-center md:justify-between md:px-10">
        <p>
          {site.name}, {site.location}. <LocalTime /> here now.
        </p>
        <ul className="flex flex-wrap gap-x-5 whitespace-nowrap">
          <li>
            <Link className="inline-block py-1.5 hover:text-ink" href="/how-i-think">
              How I think
            </Link>
          </li>
          <li>
            <a className="inline-block py-1.5 hover:text-ink" href={site.socials.github} target="_blank" rel="noreferrer">
              GitHub
            </a>
          </li>
          <li>
            <a className="inline-block py-1.5 hover:text-ink" href={site.socials.linkedin} target="_blank" rel="noreferrer">
              LinkedIn
            </a>
          </li>
          <li>
            <a className="inline-block py-1.5 hover:text-ink" href={site.cv.en.path} target="_blank" rel="noreferrer">
              CV (English)
            </a>
          </li>
          <li>
            <a className="inline-block py-1.5 hover:text-ink" href={site.cv.fr.path} target="_blank" rel="noreferrer" hrefLang="fr">
              CV (French)
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
