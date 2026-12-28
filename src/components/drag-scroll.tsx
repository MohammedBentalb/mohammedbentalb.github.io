"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";

/*
  A sideways scroll area that can be dragged with the mouse (touch already swipes), with a thin
  rail in the site's colours in place of the system scrollbar. The rail only shows when the
  content is wider than the box, and its thumb can be dragged too.
*/
export function DragScroll({
  children,
  className,
  innerClassName,
  railClassName,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  /** Colour and placement of the rail, e.g. "text-white/70 inset-x-4 bottom-1.5". */
  railClassName?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ width: number; left: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  const measure = useCallback(() => {
    const el = box.current;
    if (!el) return;
    const { scrollWidth: sw, clientWidth: cw, scrollLeft: sl } = el;
    if (sw <= cw + 1) return setThumb(null);
    const width = cw / sw;
    setThumb({ width, left: (sl / (sw - cw)) * (1 - width) });
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    if (el.firstElementChild) ro.observe(el.firstElementChild);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [measure]);

  // Drag the content itself (mouse only; a short movement threshold keeps clicks working).
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let startX = 0;
    let startLeft = 0;
    let active = false;
    let moved = false;
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || el.scrollWidth <= el.clientWidth + 1) return;
      active = true;
      moved = false;
      startX = e.clientX;
      startLeft = el.scrollLeft;
    };
    const move = (e: PointerEvent) => {
      if (!active) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < 4) return;
      if (!moved) {
        moved = true;
        setDragging(true);
        el.setPointerCapture(e.pointerId);
        window.getSelection()?.removeAllRanges();
      }
      el.scrollLeft = startLeft - dx;
    };
    const up = () => {
      active = false;
      if (moved) setDragging(false);
    };
    // a drag should not also count as a click on what is underneath
    const click = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("click", click, true);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("click", click, true);
    };
  }, []);

  // Drag the thumb on the rail.
  const onThumbDown = (e: React.PointerEvent<HTMLSpanElement>) => {
    const el = box.current;
    const rail = e.currentTarget.parentElement;
    if (!el || !rail) return;
    e.preventDefault();
    e.stopPropagation();
    const startX = e.clientX;
    const startLeft = el.scrollLeft;
    const ratio = el.scrollWidth / rail.clientWidth;
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    setDragging(true);
    const move = (ev: PointerEvent) => {
      el.scrollLeft = startLeft + (ev.clientX - startX) * ratio;
    };
    const up = () => {
      target.removeEventListener("pointermove", move);
      target.removeEventListener("pointerup", up);
      target.removeEventListener("pointercancel", up);
      setDragging(false);
    };
    target.addEventListener("pointermove", move);
    target.addEventListener("pointerup", up);
    target.addEventListener("pointercancel", up);
  };

  return (
    <div className={cn("relative", className)}>
      <div
        ref={box}
        data-lenis-prevent-horizontal
        className={cn(
          "no-scrollbar overflow-x-auto overscroll-x-contain",
          thumb && "cursor-grab",
          dragging && "cursor-grabbing select-none",
          innerClassName,
        )}
      >
        {children}
      </div>
      {thumb && (
        <div aria-hidden="true" className={cn("drag-rail absolute inset-x-4 bottom-1.5 h-[3px] rounded-full", railClassName)}>
          <span className="absolute inset-0 rounded-full bg-current opacity-15" />
          <span
            onPointerDown={onThumbDown}
            className="drag-thumb absolute inset-y-0 cursor-grab before:absolute before:inset-x-0 before:-inset-y-2.5 before:content-[''] rounded-full bg-current opacity-60 transition-opacity hover:opacity-90"
            style={{ width: `${thumb.width * 100}%`, left: `${thumb.left * 100}%` }}
          />
        </div>
      )}
    </div>
  );
}
