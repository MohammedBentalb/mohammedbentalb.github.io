/*
  Where a section link should land. The floating header covers the top ~84px, and most sections
  start with generous padding, so landing on the section's own top edge leaves its content low.
  Instead we land on the section's first line of content (its eyebrow or heading, or an element
  marked data-anchor), placed just under the header. Sections marked data-anchor-top (the pinned
  About section) land on their top edge.
*/
const HEADER_SPACE = 104;

export function sectionScrollY(target: HTMLElement) {
  if (target.hasAttribute("data-anchor-top")) {
    return target.getBoundingClientRect().top + window.scrollY;
  }
  const anchor = target.querySelector<HTMLElement>("[data-anchor]") ?? target.querySelector<HTMLElement>("p, h2") ?? target;
  return Math.max(0, anchor.getBoundingClientRect().top + window.scrollY - HEADER_SPACE);
}
