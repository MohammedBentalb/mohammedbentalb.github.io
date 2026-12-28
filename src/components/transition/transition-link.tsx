"use client";

import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useLenis } from "lenis/react";

import { useTransitionNavigate } from "@/components/transition/transition-provider";
import { sectionScrollY } from "@/lib/section-scroll";

type TransitionLinkProps = React.ComponentProps<typeof NextLink> & { href: string };

// "/", "/index.html" and "/index" are the same page; so are "/work/medix" and "/work/medix/".
function samePath(a: string, b: string) {
  const normalise = (p: string) => p.replace(/\/index(\.html)?$/, "/").replace(/\/+$/, "") || "/";
  return normalise(a) === normalise(b);
}

/*
  A next/link that plays the curtain only when it leaves the current page.
  Links to a section of the current page (like "/#cv" on the home page) glide there with Lenis instead.
  New tabs and modified clicks behave exactly like a normal link.
*/
export default function TransitionLink({ href, onClick, ...props }: TransitionLinkProps) {
  const navigate = useTransitionNavigate();
  const lenis = useLenis();
  const pathname = usePathname();
  const isThisPage = !href.includes("#") && samePath(href, pathname);

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (props.target && props.target !== "_self") return;

    const url = new URL(href, window.location.href);
    if (url.origin !== window.location.origin) return;

    if (samePath(url.pathname, window.location.pathname)) {
      // Same page: no curtain. Scroll to the section, or to the top for a bare link to this page.
      const target = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
      if (url.hash && !target) return; // unknown anchor: let the browser handle it
      event.preventDefault();
      if (target) {
        const y = sectionScrollY(target);
        if (lenis) lenis.scrollTo(y);
        else window.scrollTo({ top: y, behavior: "smooth" });
        // pressed with the keyboard: the next Tab goes on from the section, not from the top of the page
        if (event.detail === 0) {
          target.tabIndex = -1;
          target.focus({ preventScroll: true });
        }
        history.replaceState(null, "", url.hash);
      } else if (lenis) {
        lenis.scrollTo(0);
      } else {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      return;
    }

    event.preventDefault();
    navigate(href);
  }

  return <NextLink href={href} aria-current={isThisPage ? "page" : undefined} onClick={handleClick} {...props} />;
}
