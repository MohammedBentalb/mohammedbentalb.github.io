"use client";

import { use, useEffect, useRef, useState } from "react";

import { ArrowRight } from "@/components/brand-mark";
import { MenuOpen } from "@/components/layout/header-shell";
import Link from "@/components/transition/transition-link";

type Item = { href: string; label: string };

/** The section of the home page being read, if any. */
function reading(items: Item[]) {
  return items.findLast((item) => {
    const section = document.getElementById(item.href.split("#")[1]);
    return section && section.getBoundingClientRect().top < window.innerHeight * 0.45;
  })?.href;
}

/** Phones and tablets: the bar itself grows down into one card, first the sections, then the two other pages. */
export function PhoneMenu({ items }: { items: Item[] }) {
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = use(MenuOpen);
  const [here, setHere] = useState<string>();
  const close = () => setOpen(false);

  useEffect(() => {
    if (!open) return;
    const from = window.scrollY;
    const shut = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      shut();
      button.current?.focus();
    };
    const onPress = (e: PointerEvent) => {
      // light or dark can be chosen while the menu stays open
      if (!root.current?.contains(e.target as Node) && !(e.target as Element).closest("header button")) shut();
    };
    const onFocus = (e: FocusEvent) => {
      // Tab may walk through the whole bar; the menu closes once it leaves for the page behind
      if (!(e.target as Element).closest("header")) shut();
    };
    const onScroll = () => {
      if (Math.abs(window.scrollY - from) > 60) shut();
    };
    const wide = window.matchMedia("(min-width: 1024px)"); // from here up the bar shows every link
    wide.addEventListener("change", shut);
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPress);
    document.addEventListener("focusin", onFocus);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      wide.removeEventListener("change", shut);
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPress);
      document.removeEventListener("focusin", onFocus);
      window.removeEventListener("scroll", onScroll);
    };
  }, [open, setOpen]);

  return (
    <div ref={root} className="phone-menu lg:hidden">
      <button
        ref={button}
        type="button"
        className="phone-menu-button"
        aria-expanded={open}
        aria-controls="phone-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => {
          if (!open) setHere(reading(items));
          setOpen(!open);
        }}
      >
        <span aria-hidden />
        <span aria-hidden />
      </button>

      <nav id="phone-menu" aria-label="Menu" className="phone-menu-sheet" data-open={open} inert={!open}>
        <div className="phone-menu-body">
          <ul>
            {items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={here === item.href ? "true" : undefined} onClick={close}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul>
            <li>
              <Link href="/how-i-think" className="phone-menu-page phone-menu-think" onClick={close}>
                How I think
                <span aria-hidden>
                  <ArrowRight />
                </span>
              </Link>
            </li>
            <li>
              <Link href="/projects" className="phone-menu-page phone-menu-projects" onClick={close}>
                All projects
                <span aria-hidden>
                  <ArrowRight />
                </span>
              </Link>
            </li>
          </ul>
        </div>
      </nav>
    </div>
  );
}
