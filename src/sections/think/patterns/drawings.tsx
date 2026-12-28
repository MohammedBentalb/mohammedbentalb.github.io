import type { ReactNode } from "react";

/*
  Eight patterns inside one running text. Every name has a small drawing set in the line like a word;
  choosing a name lays the full drawing on the sheet, where it moves in the way the pattern works.

  A drawing is a pure function of time: `move(t)` gives the pose of each named part for t from 0 to 1.
  The server draws move(0), which is also the still picture for reduced motion, so the loop starts from
  exactly what is already on the paper.
*/

type Pose = { at?: string; seen?: number; d?: string; offset?: number };
export type Part = (name: string) => Record<string, string | number | undefined>;
export type Plate = { seconds: number; move: (t: number) => Record<string, Pose>; draw: (part: Part) => ReactNode };

/** A value that rests on its stops and eases between them. */
function track(t: number, stops: [number, number][]) {
  if (t <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    const [to, end] = stops[i];
    const [from, start] = stops[i - 1];
    if (t <= to) {
      const k = (t - from) / (to - from || 1);
      return start + (end - start) * k * k * k * (k * (k * 6 - 15) + 10);
    }
  }
  return stops[stops.length - 1][1];
}
const n = (v: number) => Number(v.toFixed(2));
const shift = (x: number, y = 0) => `translate(${n(x)} ${n(y)})`;
const turn = (deg: number, x: number, y: number) => `rotate(${n(deg)} ${x} ${y})`;

/** Repository: a card cabinet. One drawer opens, one card comes up. */
const repository: Plate = {
  seconds: 7,
  move(t) {
    const open = track(t, [[0, 1], [0.3, 1], [0.48, 0.1], [0.56, 0.1], [0.76, 1], [1, 1]]);
    const lift = track(t, [[0, 1], [0.16, 1], [0.3, 0], [0.8, 0], [0.96, 1], [1, 1]]);
    const x = -50 * open;
    const y = 29 * open;
    const poses: Record<string, Pose> = {
      front: { at: shift(x, y) },
      side: { d: `M248 80L${n(248 + x)} ${n(80 + y)}V${n(122 + y)}L248 122` },
      rail: { d: `M122 80L${n(122 + x)} ${n(80 + y)}` },
    };
    [0.16, 0.31, 0.46, 0.61, 0.76].forEach((f, i) => {
      poses[`card${i}`] = { at: shift(x * f, y * f - (i === 2 ? lift * 35 : 0)) };
    });
    return poses;
  },
  draw: (part) => (
    <>
      <path className="faint" d="M20 178H304M185 6V190" />
      <path className="line paper" d="M118 32L148 14H282V154L252 172H118Z" />
      <path className="line" d="M118 32H252V172M252 32L282 14" />
      <path className="line paper" d="M122 36H248V76H122ZM122 126H248V168H122Z" />
      <path className="thin" d="M170 48H200V58H170ZM170 139H200V149H170ZM177 66Q185 71 193 66M177 157Q185 162 193 157" />
      <path className="line shade" d="M122 80H248V122H122Z" />
      <path {...part("rail")} className="thin" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} {...part(`card${i}`)}>
          <path className={i === 2 ? "line paper hot" : "thin paper"} d="M130 86H192L196 82H222L226 86H240V120H130Z" />
          {i === 2 && <path className="thin hot" d="M140 94H188M140 101H214M140 108H202" />}
        </g>
      ))}
      <path {...part("side")} className="line shade" />
      <g {...part("front")}>
        <path className="line paper" d="M122 80H248V122H122Z" />
        <path className="thin" d="M151 86H219V105H151ZM175 111Q185 118 195 111" />
        <text x="185" y="100" textAnchor="middle">
          orders
        </text>
      </g>
    </>
  ),
};

/** Strategy: three keys on one ring. Same shank, different teeth, one lock. */
const teeth = ["V113H93V108H88V115H82V108H77V113H72V103", "V116H91V103H84V111H76V103", "V109H94V114H86V109H80V117H73V103"];
const strategy: Plate = {
  seconds: 13.5,
  move(t) {
    const step = Math.min(2, Math.floor(t * 3));
    const u = t * 3 - step;
    const inside = track(u, [[0, 1], [0.34, 1], [0.48, 0], [0.76, 0], [0.92, 1], [1, 1]]);
    const angle = -120 * (step + track(u, [[0, 0], [0.46, 0], [0.8, 1], [1, 1]]));
    const poses: Record<string, Pose> = {
      ring: { at: `${shift(102 + inside * 36, 100)} rotate(${n(angle)}) scale(0.93)` },
      bolt: { at: shift(track(u, [[0, 13], [0.2, 13], [0.34, 0], [0.88, 0], [1, 13]])) },
    };
    [0, 1, 2].forEach((i) => {
      const away = Math.abs(((((i * 120 + angle) % 360) + 540) % 360) - 180);
      poses[`key${i}`] = { seen: n(Math.max(0, 1 - away / 50)) };
    });
    return poses;
  },
  draw: (part) => (
    <>
      <path className="faint" d="M4 100H316M138 4V196" />
      <circle className="faint" cx="138" cy="100" r="95" />
      <g {...part("bolt")}>
        <path className="line paper" d="M262 90H291V110H262Z" />
      </g>
      <path className="line paper" d="M208 62H278V138H208Z" />
      <path className="line shade" d="M208 95H246V119H208" />
      <path className="thin" d="M218 95V80M227 95V84M236 95V78M214 80H222M223 84H231M232 78H240M254 84V116" />
      <circle className="thin" cx="215" cy="69" r="2" />
      <circle className="thin" cx="271" cy="69" r="2" />
      <circle className="thin" cx="215" cy="131" r="2" />
      <circle className="thin" cx="271" cy="131" r="2" />
      <g {...part("ring")}>
        <circle className="line" r="24" />
        <circle className="thin" r="20.5" />
        {teeth.map((bit, i) => {
          const key = (
            <>
              <path className="line paper" d={`M44 97H98L102 100V103${bit}H44`} transform="translate(0 -100)" />
              <path className="line paper" fillRule="evenodd" d="M46 0A15 15 0 1 1 16 0A15 15 0 1 1 46 0M39.500 0A8.500 8.500 0 1 0 22.500 0A8.500 8.500 0 1 0 39.500 0" />
              <path className="thin" d="M51 -5V5M55 -5V5" />
            </>
          );
          return (
            <g key={i} transform={`rotate(${i * 120})`}>
              {key}
              <g {...part(`key${i}`)} className="allhot">
                {key}
              </g>
            </g>
          );
        })}
      </g>
    </>
  ),
};

/** Factory: a cement tile press. Clay goes in, a finished tile slides out. */
const factory: Plate = {
  seconds: 6,
  move(t) {
    const press = track(t, [[0, 0], [0.42, 0], [0.62, 1], [0.7, 1], [0.86, 0], [1, 0]]);
    const slide = track(t, [[0, 1], [0.08, 1], [0.081, 0], [0.74, 0], [1, 1]]);
    // the same picture twice: a slab that has moved one place is the next one in the row
    const poses: Record<string, Pose> = {
      ram: { at: shift(0, press * 32) },
      wheel: { at: `translate(100 18) scale(${n(Math.cos(press * Math.PI * 3))} 1)` },
      clay: { at: shift(track(t, [[0, 0], [0.12, 0], [0.4, 64], [1, 64]])), seen: t < 0.06 ? n(t / 0.06) : track(t, [[0, 1], [0.56, 1], [0.62, 0], [1, 0]]) },
    };
    [0, 1, 2].forEach((i) => {
      const from = i === 0 ? track(t, [[0.081, 0], [0.56, 0], [0.62, 1], [1, 1]]) : 1;
      const seen = t < 0.081 ? 1 : from;
      poses[`slab${i}`] = { at: shift((i + slide) * 70), seen: i === 2 ? n(1 - slide) : seen };
    });
    return poses;
  },
  draw: (part) => (
    <>
      <path className="faint" d="M100 2V196M196 68H284M240 24V138" />
      <path className="faint" d="M216 92V132M264 92V132" />
      <g transform="translate(24 9.710) scale(0.857)">
        <path className="line paper" d="M224 40H280V96H224Z" />
        <path className="thin" d="M252 43L259.300 50.700L270 50L269.300 60.700L277 68L269.300 75.300L270 86L259.300 85.300L252 93L244.700 85.300L234 86L234.700 75.300L227 68L234.700 60.700L234 50L244.700 50.700Z" />
        <path className="thin" d="M252 56L260.500 59.500L264 68L260.500 76.500L252 80L243.500 76.500L240 68L243.500 59.500Z" />
        <circle className="thin" cx="252" cy="68" r="4" />
      </g>
      <path className="line paper" d="M14 142H306V150H14Z" />
      <path className="line" d="M30 150L24 182M290 150L296 182M64 150V182M136 150V182" />
      <path className="faint" d="M10 182H310" />
      <path className="line shade" d="M72 150V164H128V150" />
      <g {...part("clay")}>
        <path className="line paper" d="M22 142C20 130 28 124 36 124S52 130 50 142Z" />
      </g>
      {[2, 1, 0].map((i) => (
        <g key={i} {...part(`slab${i}`)}>
          <path className={i === 0 ? "line paper hot" : "line paper"} d="M76 134H124V142H76Z" />
        </g>
      ))}
      <path className="line paper" d="M56 46H64V142H56ZM136 46H144V142H136Z" />
      <g {...part("ram")}>
        <path className="line paper" d="M95 8H105V88H95Z" />
        <path className="thin" d="M95 54L105 50M95 60L105 56M95 66L105 62M95 72L105 68M95 78L105 74M95 84L105 80" />
        <path className="line paper" d="M88 86H112V94H88ZM74 94H126V102H74Z" />
      </g>
      <path className="line paper" d="M48 32H152V46H48Z" />
      <path className="thin" d="M88 32V46M112 32V46" />
      <path className="line paper" d="M95 18H105V32H95Z" />
      <g {...part("wheel")}>
        <path className="line" d="M-40 0H40" />
        <circle className="line paper" cx="-40" r="6" />
        <circle className="line paper" cx="40" r="6" />
      </g>
    </>
  ),
};

/** Observer: a bell rings once, and three listeners each react in their own way. */
const observer: Plate = {
  seconds: 6.5,
  move(t) {
    const ringing = t < 0.44 ? Math.sin((t / 0.44) * Math.PI * 7) * (1 - t / 0.44) ** 1.4 : 0;
    const poses: Record<string, Pose> = {
      bell: { at: turn(ringing * 13, 78, 40) },
      clapper: { at: turn(ringing * -11, 78, 62) },
      lamp: { seen: track(t, [[0, 0.9], [0.05, 0.9], [0.16, 0], [0.24, 0], [0.36, 0.9], [1, 0.9]]) },
      sign: { at: turn(t < 0.22 ? 0 : Math.sin((t - 0.22) * 34) * 15 * Math.exp(-(t - 0.22) * 5) * (1 - t), 254, 88) },
      wheel: { at: turn(track(t, [[0, 0], [0.26, 0], [0.8, 180], [1, 180]]), 254, 158) },
    };
    [0, 1, 2].forEach((i) => {
      const at = 48 + i * 40;
      const u = t < 0.02 ? 1 : (t - 0.02 - i * 0.07) / 0.36;
      // at rest three ripples stand in the air; when the bell rings they are sent out again
      const late = track(t, [[0.7, 0], [1, 1]]);
      const k = Math.min(1, Math.max(0, u));
      const flying = u > 0 && u < 1;
      poses[`wave${i}`] = {
        at: `translate(78 84) scale(${n(flying ? 34 + 116 * k : at)})`,
        seen: n(t < 0.02 ? 1 - t / 0.02 : flying ? Math.min(1, k * 6) * (1 - k) ** 0.6 : late * (t > 0.7 ? 1 : 0)),
      };
    });
    return poses;
  },
  draw: (part) => (
    <>
      <path className="faint" d="M78 4V194M4 84H308" />
      <path className="line" d="M18 184V26H104M18 58Q18 26 50 26" />
      <path className="thin" d="M12 184H24M78 26V34" />
      {[0, 1, 2].map((i) => (
        <g key={i} {...part(`wave${i}`)}>
          <path className="line hot still" d="M.788 -.616A1 1 0 0 1 .788 .616" />
        </g>
      ))}
      <g {...part("bell")}>
        <g {...part("clapper")}>
          <path className="line" d="M78 62V110" />
          <circle className="line paper" cx="78" cy="114" r="5" />
        </g>
        <circle className="line paper" cx="78" cy="39" r="5" />
        <path className="line paper" d="M78 44C92 44 98 54 99 70C100 88 104 97 111 105H45C52 97 56 88 57 70C58 54 64 44 78 44Z" />
        <path className="thin" d="M50 99H106M57.500 72H98.500M58 67H98" />
      </g>
      <path className="line" d="M298 184V14" />
      <path className="thin" d="M291 184H305M298 24H254V34M298 82H242M298 158H254M284 24Q298 24 298 38M284 82Q298 82 298 96" />
      <circle {...part("lamp")} className="glow" cx="254" cy="54" r="19" />
      <path className="line paper" d="M254 34C262 34 267 40 268 48H240C241 40 246 34 254 34Z" />
      <path className="line paper" d="M247 48A7.500 7.500 0 0 0 261 48" />
      <g {...part("sign")}>
        <path className="thin" d="M246 82V92M262 82V92" />
        <path className="line paper" d="M236 92H272V112H236Z" />
        <path className="thin" d="M243 99H265M243 105H258" />
      </g>
      <g {...part("wheel")}>
        <circle className="line paper" cx="254" cy="158" r="18" />
        <circle className="thin" cx="254" cy="158" r="14" />
        <path className="thin" d="M254 144V172M240 158H268M244.100 148.100L263.900 167.900M263.900 148.100L244.100 167.900" />
        <circle className="line paper" cx="254" cy="158" r="4" />
      </g>
    </>
  ),
};

/** Adapter: two pins on one side, three on the other, and a small piece that speaks both. */
const adapter: Plate = {
  seconds: 7,
  move(t) {
    const joined = track(t, [[0, 0], [0.12, 0], [0.32, 1], [0.8, 1], [1, 0]]);
    return {
      left: { at: shift(joined * 32) },
      right: { at: shift(joined * -32) },
      spark: { offset: n(0.16 - track(t, [[0, 0], [0.34, 0], [0.78, 1.16], [1, 1.16]])), seen: t > 0.33 && t < 0.79 ? 1 : 0 },
    };
  },
  draw: (part) => (
    <>
      <path className="faint" d="M4 96H316M160 22V170" />
      <g {...part("left")}>
        <path className="line" d="M-60 158C6 158 2 96 44 96" />
        <path className="line paper" d="M94 83H118V89H94ZM94 103H118V109H94Z" />
        <path className="line paper" d="M60 70H94V122H60C48 122 44 112 44 96S48 70 60 70Z" />
        <path className="thin" d="M86 70V122M54 84V108M60 82V110M66 82V110" />
      </g>
      <g {...part("right")}>
        <path className="line" d="M380 34C314 34 318 96 276 96" />
        <path className="line paper" d="M226 64H260C272 64 276 78 276 96S272 128 260 128H226Z" />
        <path className="thin shade" d="M226 73H246V79H226M226 93H246V99H226M226 113H246V119H226" />
        <path className="thin" d="M254 82V110M260 82V110M266 84V108" />
      </g>
      <path className="line paper" d="M194 73H214V79H194ZM194 93H214V99H194ZM194 113H214V119H194Z" />
      <path className="line paper" d="M126 60H194V132H126Z" />
      <path className="line shade" d="M126 83H150V89H126M126 103H150V109H126" />
      <path className="thin" d="M150 86C172 86 172 76 194 76M150 86C172 86 172 96 194 96M150 106C172 106 172 116 194 116" />
      <path className="thin" d="M132 66H188M132 126H188" />
      <path {...part("spark")} className="hot spark" pathLength={1} d="M-28 158C38 158 34 96 76 96H98C116 96 112 86 126 86H150C172 86 172 96 194 96H244C286 96 282 34 348 34" />
      <text x="69" y="146" textAnchor="middle">
        theirs
      </text>
      <text x="251" y="152" textAnchor="middle">
        mine
      </text>
    </>
  ),
};

/** Decorator: a lantern inside a lantern inside a lantern. The same shape every time, one layer more. */
const lantern = "M0 -31C11 -29 16 -23 17 -16H-17C-16 -23 -11 -29 0 -31ZM-15 -16H15L18 14H-18ZM-20 14H20V19H-20Z";
const decorator: Plate = {
  seconds: 8.5,
  move(t) {
    const outer = track(t, [[0, 1], [0.18, 1], [0.32, 0], [0.7, 0], [0.88, 1], [1, 1]]);
    const inner = track(t, [[0, 1], [0.28, 1], [0.42, 0], [0.5, 0], [0.68, 1], [1, 1]]);
    return {
      outer: { at: shift(0, -30 * (1 - outer)), seen: n(outer) },
      inner: { at: shift(0, -24 * (1 - inner)), seen: n(inner) },
      flame: { at: `translate(128 110) scale(${n(1 + 0.05 * Math.sin(t * Math.PI * 14))} ${n(1 + 0.09 * Math.sin(t * Math.PI * 10))})` },
      glow: { seen: n(0.55 + 0.2 * inner + 0.2 * outer) },
    };
  },
  draw: (part) => (
    <>
      <path className="faint" d="M128 2V194M20 173.500H236" />
      <circle {...part("glow")} className="glow" cx="128" cy="108" r="21" />
      <g {...part("flame")}>
        <path className="thin" d="M0 -7C5 -1 5 5 0 6C-5 5 -5 -1 0 -7Z" />
      </g>
      <path className="line" transform="translate(128 108)" d={lantern} />
      <path className="thin" d="M121 92L119 122M135 92L137 122M128 77V72" />
      <path className="thin" d="M149 116Q188 128 222 128" />
      <text x="228" y="132">
        handler
      </text>
      <g {...part("inner")}>
        <path className="line still" transform="translate(128 110) scale(1.9)" d={lantern} />
        <path className="thin" d="M128 51V44M103 80L99 136M153 80L157 136" />
        <path className="thin" d="M160 94Q194 86 222 86" />
        <text x="228" y="90">
          auth
        </text>
      </g>
      <g {...part("outer")}>
        <path className="line hot still" transform="translate(128 118) scale(2.900)" d={lantern} />
        <circle className="line hot" cx="128" cy="19" r="5" />
        <path className="thin hot" d="M128 28V24M86 72L78 158M170 72L178 158" />
        <path className="thin" d="M176 60Q200 44 222 44" />
        <text x="228" y="48">
          log
        </text>
      </g>
    </>
  ),
};

/** Singleton: whoever asks for a new fountain is walked to the one that exists. */
const fountain = "M110 178H210V170H110ZM121 170H199V162H121ZM150 162C156 146 156 128 151 116H169C164 128 164 146 170 162M110 92H210C206 108 186 116 160 116S114 108 110 92Z";
const singleton: Plate = {
  seconds: 7,
  move(t) {
    const near = track(t, [[0, 0], [0.18, 0], [0.5, 1], [0.8, 1], [1, 1]]);
    const seen = track(t, [[0, 1], [0.36, 1], [0.5, 0], [0.82, 0], [1, 1]]);
    const back = t > 0.6;
    return {
      west: { at: shift(back ? -104 : -104 * (1 - near)), seen: n(seen) },
      east: { at: shift(back ? 104 : 104 * (1 - near)), seen: n(seen) },
      word: { seen: track(t, [[0, 1], [0.2, 1], [0.28, 0], [0.9, 0], [1, 1]]) },
      one: { seen: track(t, [[0, 0], [0.4, 0], [0.52, 1], [0.7, 1], [0.9, 0]]) },
      water: { offset: n(-t * 84) },
    };
  },
  draw: (part) => (
    <>
      <path className="faint" d="M4 178H316M160 6V194M56 60V194M264 60V194" />
      {["west", "east"].map((side) => (
        <g key={side} {...part(side)}>
          <path className="ghost" d={fountain} />
          <text {...part("word")} x="160" y="80" textAnchor="middle">
            new?
          </text>
        </g>
      ))}
      <path className="line paper" d={fountain} />
      <path className="thin" d="M116 98H204M154 122H166" />
      <path className="line paper" d="M155 92V72H165V92" />
      <path className="thin" d="M151 72H169" />
      <g {...part("water")} className="water">
        <path d="M160 72C158 36 124 32 122 92" />
        <path d="M160 72C162 36 196 32 198 92" />
        <path d="M160 72C160 50 141 46 140 92" />
        <path d="M160 72C160 50 179 46 180 92" />
      </g>
      <g {...part("one")} className="allhot">
        <path className="line" d={fountain} />
      </g>
    </>
  ),
};

/** Circuit breaker: an old knife switch. Three failures lift the blade, then one careful try closes it. */
const wire: [number, number][] = [[0, 152], [24, 150], [44, 143], [60, 134], [76, 127], [96, 124], [104, 112], [196, 112], [204, 124], [222, 127], [238, 136], [254, 142], [274, 143], [274, 100]];
function along(u: number): [number, number] {
  const lengths = wire.slice(1).map(([x, y], i) => Math.hypot(x - wire[i][0], y - wire[i][1]));
  let left = Math.min(1, Math.max(0, u)) * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i]) {
      const k = left / lengths[i];
      return [wire[i][0] + (wire[i + 1][0] - wire[i][0]) * k, wire[i][1] + (wire[i + 1][1] - wire[i][1]) * k];
    }
    left -= lengths[i];
  }
  return wire[wire.length - 1];
}
const breaker: Plate = {
  seconds: 12,
  move(t) {
    const poses: Record<string, Pose> = {
      blade: { at: turn(track(t, [[0, -46], [0.16, -46], [0.26, -12], [0.31, -12], [0.35, 0], [0.9, 0], [0.925, -46], [1, -46]]), 104, 112) },
      lamp: { seen: track(t, [[0, 0], [0.45, 0], [0.49, 0.9], [0.62, 0.9], [0.66, 0], [1, 0]]) },
    };
    // one careful try, then a normal call, then three that find nobody
    const calls = [0.35, 0.48, 0.63, 0.71, 0.79];
    const now = calls.findIndex((from) => t >= from && t < from + 0.12);
    const u = now < 0 ? 0 : (t - calls[now]) / 0.12;
    const [x, y] = along(now < 0 ? 0 : u);
    poses.call = { at: shift(x, y), seen: now < 0 ? 0 : n(Math.min(1, u * 8, (1 - u) * 8)) };
    [0.75, 0.83, 0.9].forEach((from, i) => {
      poses[`miss${i}`] = { seen: track(t, [[0, 1], [0.49, 1], [0.54, 0], [from, 0], [from + 0.02, 1]]) };
    });
    return poses;
  },
  draw: (part) => (
    <>
      <path className="faint" d="M4 112H312M104 12V190M196 60V190" />
      <path className="faint" d="M168.700 47.300A91 91 0 0 1 195 112" />
      <path className="line" d="M0 152C46 152 56 124 96 124M204 124C240 124 236 143 262 143H274V104" />
      <path className="line paper" d="M78 134H222V158H78Z" />
      <path className="thin" d="M84 164H216M84 158V164M216 158V164" />
      <circle className="thin" cx="87" cy="146" r="2.500" />
      <circle className="thin" cx="213" cy="146" r="2.500" />
      <path className="line paper" d="M94 134V124H114V134M99 124V106H109V124M186 134V124H206V134M190 124V104M202 124V104" />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <circle className="thin" cx={134 + i * 16} cy="146" r="4" />
          <circle {...part(`miss${i}`)} className="dot" cx={134 + i * 16} cy="146" r="4" />
        </g>
      ))}
      <g {...part("blade")}>
        <path className="line paper hot" d="M104 108.500H206V115.500H104Z" />
        <path className="line paper" d="M206 107H214C222 105 232 105 236 112C232 119 222 119 214 117H206Z" />
        <circle className="line paper" cx="104" cy="112" r="6" />
        <circle className="thin" cx="104" cy="112" r="1.500" />
      </g>
      <circle {...part("lamp")} className="glow" cx="274" cy="76" r="30" />
      <path className="line paper" d="M266 104V97C257 91 254 84 254 76A20 20 0 0 1 294 76C294 84 291 91 282 97V104Z" />
      <path className="thin" d="M266 100H282M268 97L265 78L270 83L274 77L278 83L283 78L280 97" />
      <g {...part("call")}>
        <circle className="dot" r="4.500" />
      </g>
    </>
  ),
};

/** The drawing of each pattern, by its id. */
export const plates: Record<string, Plate> = {
  repository,
  strategy,
  factory,
  observer,
  adapter,
  decorator,
  singleton,
  breaker,
};
