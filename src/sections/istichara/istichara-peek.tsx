"use client";

import { useRef, useState } from "react";
import { DragScroll } from "@/components/drag-scroll";
import { AnimatePresence, m } from "motion/react";

import { useArrive } from "@/lib/use-arrive";
import { cn } from "@/lib/utils";
import { GlowFrame, TryHint } from "@/components/interactive-hint";

type NoteId = "controller" | "route" | "container" | "param" | "preserve";

const notes: Record<NoteId, { title: string; body: string }> = {
  controller: {
    title: "Found by the router",
    body: "At boot, the router scans classes marked #[RouteController] and reads their #[Route] methods to build the route table. No routes file.",
  },
  route: {
    title: "Path, verbs, auth, roles",
    body: "#[Route] carries the path, the HTTP verbs, whether a token is required and which roles may call it. The resolver runs the authentication then the authorisation middleware before the method is called.",
  },
  container: {
    title: "Nobody calls new",
    body: "The container reads these constructor types with ReflectionClass and builds each dependency, and its dependencies, once. Interfaces resolve to classes through a config map.",
  },
  param: {
    title: "Typed path parameters",
    body: "The {id} segment is matched in the path and passed to the method as the int $id argument.",
  },
  preserve: {
    title: "Opt-in serialisation",
    body: "The serializer walks properties with Reflection and outputs only those marked #[Preserve], following nested objects. Anything unmarked never leaves the server.",
  },
};

type Segment = string | { note: NoteId; text: string };

// Trimmed from AvocatController.php and Person.php in the ISTICHARA repository.
const code: Segment[][] = [
  [{ note: "controller", text: "#[RouteController]" }],
  ["class AvocatController {"],
  ["    public function __construct("],
  [
    "        ",
    { note: "container", text: "private AvocatRepository $avocatRepo," },
  ],
  ["        ", { note: "container", text: "private Validator $validator," }],
  ["        ", { note: "container", text: "private ToArray $toArray," }],
  ["    ) {}"],
  [""],
  ["    ", { note: "route", text: '#[Route("/avocats/get/{id}", ["GET"])]' }],
  [
    "    public function showOneAvocat(",
    { note: "param", text: "int $id" },
    ") {",
  ],
  ["        $avocat = $this->avocatRepo->find($id);"],
  ["        if (!$avocat) throw new LocalErrorException(..., 404);"],
  ["        return $this->toArray->objectToArray($avocat);"],
  ["    }"],
  ["}"],
  [""],
  ["class Person {"],
  ["    ", { note: "preserve", text: "#[Preserve]" }],
  ["    protected string $email;"],
  ["}"],
];

export function IsticharaPeek() {
  const [active, setActive] = useState<NoteId>("container");
  const [explored, setExplored] = useState(false);
  const note = notes[active];
  const root = useRef<HTMLDivElement>(null);
  useArrive(root);

  function show(id: NoteId) {
    setActive(id);
    setExplored(true);
  }

  return (
    <div ref={root} className="piece-code grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,4fr)] lg:gap-14 [&>*]:min-w-0">
      <div className="relative">
        <TryHint done={explored} arrow="down-right" floating>
          <span className="[@media(hover:hover)]:hidden">tap the highlighted code</span>
          <span className="hidden [@media(hover:hover)]:inline">hover the highlighted code</span>
        </TryHint>
        <GlowFrame done={explored} className="[--glow-radius:1.25rem]">
          <DragScroll className="overflow-hidden rounded-xl bg-[#0c0909]" railClassName="text-[#d2ad62]">
          <pre className="w-max min-w-full p-5 font-mono text-[0.8rem] leading-[1.9] text-white/60 md:text-[0.88rem]">
            <code>
              {code.map((line, i) => (
                <span key={i} className="piece-line block min-h-[1lh]" style={{ "--i": i } as React.CSSProperties}>
                  {line.map((seg, j) =>
                    typeof seg === "string" ? (
                      <span key={j}>{seg}</span>
                    ) : (
                      <button
                        key={j}
                        type="button"
                        onMouseEnter={() => show(seg.note)}
                        onFocus={() => show(seg.note)}
                        onClick={() => show(seg.note)}
                        aria-pressed={active === seg.note}
                        className={cn(
                          "rounded-[3px] px-0.5 text-left transition-colors",
                          active === seg.note
                            ? "bg-[#d45e70] text-[#0f0b0c]"
                            : "text-[#e8a3ad] underline decoration-[#d45e70]/50 decoration-dotted underline-offset-4",
                        )}
                      >
                        {seg.text}
                      </button>
                    ),
                  )}
                </span>
              ))}
            </code>
          </pre>
          </DragScroll>
        </GlowFrame>
      </div>
      <div aria-live="polite" className="piece-late lg:pt-6">
        <AnimatePresence mode="wait">
          <m.div
            key={active}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <h3 className="mt-4 font-display text-3xl uppercase leading-none">
              {note.title}
            </h3>
            <p className="mt-4 max-w-[46ch] text-lg leading-relaxed">
              {note.body}
            </p>
          </m.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
