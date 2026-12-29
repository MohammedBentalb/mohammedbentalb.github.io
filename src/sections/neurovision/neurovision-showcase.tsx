"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { animate, AnimatePresence, m } from "motion/react";

import { useArrive } from "@/lib/use-arrive";
import { cn } from "@/lib/utils";
import { GlowFrame, TryHint } from "@/components/interactive-hint";

type Stage = {
  name: string;
  detail: string;
  facts: string[];
};

// The four models, in the order they were built. This is a real sequence, so it is numbered.
const stages: Stage[] = [
  {
    name: "CNN from scratch",
    detail:
      "A baseline to know what the data alone can do: three convolution blocks and a small dense head.",
    facts: ["Conv 32, 32, 64 with max pooling", "Dropout 0.5", "Adam, lr 1e-3"],
  },
  {
    name: "Transfer learning",
    detail:
      "MobileNetV2 trained on ImageNet, frozen, with a new classification head for the four classes.",
    facts: ["Global average pooling", "Dropout 0.3", "Base weights frozen"],
  },
  {
    name: "Fine-tuning",
    detail:
      "The last 40 layers of MobileNetV2 unfrozen and trained slowly. BatchNorm layers stay frozen so their statistics don't drift on a small dataset.",
    facts: [
      "40 layers unfrozen",
      "BatchNorm kept frozen",
      "lr 1e-4, early stopping on val loss",
    ],
  },
  {
    name: "YOLOv8 detection",
    detail:
      "From what is in the scan to where it is: a box, a class and a score per finding.",
    facts: [
      "YOLOv8s at 640 px",
      "Rotation 10°, scale 0.3, mosaic 0.5",
      "Patience 15 epochs",
    ],
  },
];

/** Where the scan line rests, in percent. */
const REST = 58;

function ScanReveal() {
  const [scan, setScan] = useState(REST);
  const [touched, setTouched] = useState(false);
  const scanBox = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const start = useRef<{ x: number; y: number; sideways: boolean } | null>(null);

  // As it arrives, the line crosses the whole scan once, finds the tumour, and comes back to rest.
  const figure = useRef<HTMLElement>(null);
  const sweep = useRef<{ stop: () => void } | null>(null);
  useArrive(figure, {
    amount: 0.35,
    onArrive: () => {
      if (figure.current?.dataset.arrive !== "go") return;
      sweep.current = animate(0, [0, 100, REST], { duration: 2.4, times: [0, 0.6, 1], ease: "easeInOut", onUpdate: (v) => setScan(Math.round(v * 10) / 10) });
    },
  });
  useEffect(() => () => sweep.current?.stop(), []);

  // The scan line follows the pointer. On phones the box only claims sideways drags
  // (touch-action: pan-y), so a vertical swipe over it still scrolls the page.
  const moveTo = (clientX: number) => {
    const r = scanBox.current?.getBoundingClientRect();
    if (!r) return;
    sweep.current?.stop();
    setScan(Math.round(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100))));
    setTouched(true);
  };

  return (
    <figure ref={figure} className="piece-scan relative">
      <TryHint done={touched} arrow="down-right" floating>
        drag the scan line
      </TryHint>
      <GlowFrame done={touched} className="[--glow-radius:1.25rem]">
        <div
          ref={scanBox}
          className="relative aspect-[4/3] cursor-ew-resize touch-pan-y select-none overflow-hidden rounded-xl bg-black has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-saffron"
          onPointerDown={(e) => {
            dragging.current = true;
            start.current = { x: e.clientX, y: e.clientY, sideways: e.pointerType === "mouse" };
            // a mouse press jumps the line there; a finger only moves it once it slides sideways
            if (e.pointerType === "mouse") {
              e.currentTarget.setPointerCapture(e.pointerId);
              moveTo(e.clientX);
            }
          }}
          onPointerMove={(e) => {
            const st = start.current;
            if (!dragging.current || !st) return;
            // a finger has to go clearly sideways before the line follows it
            if (!st.sideways) {
              const dx = Math.abs(e.clientX - st.x);
              const dy = Math.abs(e.clientY - st.y);
              if (dy > dx || dx < 8) return;
              st.sideways = true;
            }
            moveTo(e.clientX);
          }}
          onPointerUp={() => (dragging.current = false)}
          onPointerCancel={() => (dragging.current = false)}
          onLostPointerCapture={() => (dragging.current = false)}
        >
          <Image
            src="/work/neurovision-scan.jpg"
            draggable={false}
            alt="An axial brain MRI slice with a bright rounded mass in the left hemisphere."
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          {/* The "model view": same image, re-graded, with the detection drawn on top. Revealed left of the scan line. */}
          <div
            className="absolute inset-0"
            style={{ clipPath: `inset(0 ${100 - scan}% 0 0)` }}
            aria-hidden="true"
          >
            <Image
              src="/work/neurovision-scan.jpg"
              draggable={false}
              alt=""
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover [filter:grayscale(1)_contrast(1.5)_brightness(0.8)]"
            />
            <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent_0_3px,rgb(133_128_255/0.12)_3px_4px)]" />
            <div className="absolute left-[25.5%] top-[35.5%] h-[19%] w-[14.2%] border-2 border-saffron">
              <span className="absolute -top-6 left-[-2px] whitespace-nowrap bg-saffron px-1.5 py-0.5 font-mono text-[0.75rem] font-semibold text-black">
                tumour
              </span>
            </div>
          </div>
          <div
            className="pointer-events-none absolute inset-y-0 w-px bg-saffron shadow-[0_0_18px_2px_var(--saffron)]"
            style={{ left: `${scan}%` }}
          />
          <input
            type="range"
            min={0}
            max={100}
            data-press={20}
            value={scan}
            onChange={(e) => {
              sweep.current?.stop();
              setScan(Number(e.target.value));
              setTouched(true);
            }}
            aria-label="Move the scan line to compare the photo with the detection view"
            className="peer sr-only"
          />
        </div>
      </GlowFrame>
      <figcaption className="mt-3 text-sm text-ink-soft">
        Drag across the scan. Left of the line is the detector’s output: a box
        around the tumour. Illustration, not patient data.
      </figcaption>
    </figure>
  );
}

function Stages({ code }: { code: ReactNode }) {
  const [active, setActive] = useState(3);
  const stage = stages[active];
  const root = useRef<HTMLDivElement>(null);
  useArrive(root);

  return (
    <div ref={root} className="piece-stages relative flex flex-col">
      <TryHint arrow="down-right" floating className="mb-4 lg:mb-1">
        click a number to see each step
      </TryHint>
      <ol
        className="grid grid-cols-2 gap-x-2 gap-y-4 sm:grid-cols-4"
        aria-label="Models, in the order they were built"
      >
        {stages.map((s, i) => (
          <li key={s.name} style={{ "--i": i } as React.CSSProperties}>
            <button
              type="button"
              onClick={() => setActive(i)}
              aria-current={i === active ? "step" : undefined}
              className={cn(
                "group w-full border-t-2 pt-3 text-left transition-colors",
                i === active
                  ? "border-accent"
                  : "border-line hover:border-ink-soft",
              )}
            >
              <span
                className={cn(
                  "block font-display text-3xl",
                  i === active ? "text-accent" : "text-ink-soft",
                )}
              >
                {i + 1}
              </span>
              <span className="mt-1 block text-sm leading-tight text-ink">
                {s.name}
              </span>
            </button>
          </li>
        ))}
      </ol>

      <div className="piece-late mt-8 min-h-44">
        <AnimatePresence mode="wait">
          <m.div
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <p className="max-w-[52ch] text-lg leading-relaxed">
              {stage.detail}
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {stage.facts.map((f) => (
                <li
                  key={f}
                  className="rounded-sm bg-paper-2 px-2.5 py-1 text-sm text-ink-soft"
                >
                  {f}
                </li>
              ))}
            </ul>
          </m.div>
        </AnimatePresence>
      </div>

      <div className="piece-late mt-auto pt-8">
        <p className="mb-3 text-ink">
          Then the gate. Any run can be trained, but only a better one becomes
          the champion:
        </p>
        {code}
      </div>
    </div>
  );
}

export function NeuroVisionShowcaseClient({ code }: { code: ReactNode }) {
  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16 [&>*]:min-w-0">
      <ScanReveal />
      <Stages code={code} />
    </div>
  );
}
