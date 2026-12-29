import type { ArchiveGroup } from "@/content/archive";

/*
  A small pen drawing for each chapter. Every shape has pathLength 1, so styles/project-folders.css can
  draw them one after the other. "pen" is ink, "red" is the part that matters, "brass" is for the points.
*/

const line = (d: string, tone = "pen") => <path key={d} d={d} pathLength={1} className={tone} />;
const point = (cx: number, cy: number) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2.6} pathLength={1} className="brass" />;

const sketches: Record<ArchiveGroup, React.ReactNode[]> = {
  // a gateway with its lock, and the services behind it
  platforms: [
    line("M8 62C18 61 27 62.5 38 62"),
    line("M39 41C38.5 55 39.5 69 39 84C46 85 54 83.5 62 84C62.5 70 61.5 55 62 41C54 40 47 41.5 39 41Z", "red"),
    line("M50.5 63.5C47 63.5 46.5 57.5 50.5 57.5C54.5 57.5 54 63.5 50.5 63.5V69", "red"),
    line("M62 53C78 50 80 22 98 20"),
    line("M99 11C109 10 122 11.5 132 11C132.5 17 131.5 23 132 29C121 29.5 110 28.5 99 29Z"),
    line("M62 59C78 58 84 47 98 46"),
    line("M99 37C110 36.5 121 37.5 132 37V55C121 55.5 110 54.5 99 55Z"),
    line("M62 66C78 67 84 77 98 77"),
    line("M99 68L132 67.5C132.5 73 131.5 80 132 86H99Z"),
    line("M62 72C78 76 80 103 98 104"),
    line("M99 95C110 94.5 122 95.5 132 95L131.5 113H99Z"),
  ],
  // measured points, and the curve that explains them
  ai: [
    line("M14 8C13.5 40 14.5 76 14 108C52 108.5 96 107.5 136 108"),
    ...[[30, 88], [42, 96], [47, 78], [58, 82], [62, 58], [78, 58], [84, 34], [97, 39], [108, 22], [121, 32]].map(([x, y]) => point(x, y)),
    line("M18 98C48 95 56 74 72 55C88 36 104 26 132 22", "red"),
  ],
  // a page in a browser, and the pointer on it
  interfaces: [
    line("M10 16C48 15 92 16.5 132 16C132.5 46 131.5 76 132 104C92 104.5 50 103.5 10 104C10.5 76 9.5 46 10 16Z"),
    line("M10 31C50 30.5 92 31.5 132 31"),
    line("M18 23.5H21M27 23.5H30M36 23.5H39"),
    line("M22 46C40 45.5 56 46.5 72 46M22 56C34 55.5 48 56.5 60 56"),
    line("M22 72H52V92H22Z"),
    line("M60 72H90V92H60Z"),
    line("M100 60L121 82L110.5 82.5L105 92Z", "red"),
  ],
  // a prompt, and a pointer moving along the memory
  systems: [
    line("M12 12L29 25L12 38"),
    line("M38 40H60", "red"),
    line("M12 82C52 81.5 94 82.5 134 82V104C94 104.5 52 103.5 12 104Z"),
    line("M36 82V104M60.5 82V104M85 82V104M109.5 82V104"),
    line("M48 74C52 62 66 62 72 74M69 70L72.5 75L76 69", "red"),
  ],
};

export function ChapterSketch({ group, className }: { group: ArchiveGroup; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 142 118" className={className}>
      {sketches[group].map((shape, i) => (
        <g key={i} style={{ "--i": i } as React.CSSProperties}>
          {shape}
        </g>
      ))}
    </svg>
  );
}
