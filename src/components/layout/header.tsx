import Link from "@/components/transition/transition-link";

import { ArrowRight } from "@/components/brand-mark";
import { HeaderShell } from "@/components/layout/header-shell";
import { PhoneMenu } from "@/components/layout/phone-menu";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { site } from "@/content/site";
import { cn } from "@/lib/utils";

// Sections of the home page, named by what you find there.
const nav = [
  { href: "/#about", label: "About me" },
  { href: "/#work", label: "Featured work" },
  { href: "/#stack", label: "Stack" },
  { href: "/#experience", label: "Experience" },
  { href: "/#cv", label: "CV" },
];

/** The links that open a page of their own: marked with an oxblood badge so they read as doors, not scrolls. */
function DoorLink({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={cn("nav-link nav-door inline-flex items-center gap-2 whitespace-nowrap", className)}>
      {children}
      <span aria-hidden className="flex size-5 items-center justify-center rounded-full bg-accent text-[#f1ece4] transition-transform duration-500 group-hover/door:-rotate-45">
        <ArrowRight className="size-3" />
      </span>
    </Link>
  );
}

export function Header() {
  return (
    <HeaderShell>
      <div className="header-inner mx-auto grid h-18 max-w-[1440px] grid-cols-[1fr_auto] items-center px-5 transition-[height,padding] duration-500 md:px-10 lg:grid-cols-[1fr_auto_1fr]">
        <Link href="/" className="font-display text-base uppercase leading-none sm:text-lg" aria-label={`${site.name}, home`}>
          Bentalb
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-5 text-sm max-[1100px]:gap-4 xl:gap-7">
            {nav.map((item) => (
              // on the narrowest desktop bar there is room for one link less
              <li key={item.href} className={item.label === "Stack" ? "max-[1180px]:hidden" : undefined}>
                <Link href={item.href} className="nav-link">
                  {item.label}
                </Link>
              </li>
            ))}
            <li aria-hidden className="h-4 w-px bg-current opacity-25" />
            <li className="group/door">
              <DoorLink href="/how-i-think" className="nav-think">
                How I think
              </DoorLink>
            </li>
            <li className="group/door">
              <DoorLink href="/projects" className="nav-projects">All projects</DoorLink>
            </li>
          </ul>
        </nav>

        <div className="flex items-center justify-end gap-2 md:gap-4">
          <span className="group/door hidden text-sm sm:inline-flex lg:hidden">
            <DoorLink href="/projects" className="nav-projects">All projects</DoorLink>
          </span>
          <ThemeToggle />
          <Link
            href="/#contact"
            aria-label="Get in touch"
            className="header-cta group/cta inline-flex h-10 items-center gap-2 whitespace-nowrap rounded-full bg-[#f1ece4] px-3 text-sm font-medium text-[#161112] min-[350px]:px-4 dark:bg-[#e4dbd0] transition-colors duration-300 hover:!bg-[#8e2433] hover:!text-[#f1ece4]"
          >
            {/* the label shortens on narrow phones so the bar never spills off the screen */}
            <span className="hidden sm:inline">Get in touch</span>
            <span className="hidden min-[350px]:inline sm:hidden">Contact</span>
            <svg viewBox="0 0 20 20" aria-hidden="true" className="size-[18px] min-[350px]:hidden" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round">
              <rect x="2.5" y="4.5" width="15" height="11" rx="2" />
              <path d="M3 5.5l7 5.5 7-5.5" strokeLinecap="round" />
            </svg>
            <ArrowRight className="hidden text-accent min-[350px]:block transition-[color,transform] duration-300 group-hover/cta:translate-x-0.5 group-hover/cta:text-[#f1ece4]" />
          </Link>
          <PhoneMenu items={nav} />
        </div>
      </div>
    </HeaderShell>
  );
}
