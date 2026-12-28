import { bigGear, mesh, smallGear } from "./geometry";

/** One small object per layer, standing on its sheet: 0,0 is the middle of its foot. */
export const objects = [
  // a door that opens
  <g key="door">
    <path d="M-15 -2.5V-36A19 19 0 0 1 23 -36V-2.5" transform="translate(4 0)" />
    <path d="M-21 0V-35A19 19 0 0 1 17 -35V0Z" />
    <path className="layers-dark" d="M-14 0V-34.5A12 12 0 0 1 10 -34.5V0Z" />
    <g className="layers-leaf">
      <path d="M-14 0V-34.5A12 12 0 0 1 10 -34.5V0Z" />
      <path className="layers-fine" d="M-10 -4V-19H6V-4ZM-10 -23V-34A8 8 0 0 1 6 -34V-23Z" />
      <circle className="layers-dot" cx={7.6} cy={-17} r={1.3} />
    </g>
    <path d="M-27 0H31V3.5H-27Z" />
  </g>,
  // a sieve: big grains stay on top
  <g key="sieve">
    <path d="M-27 -20V0M27 -20V0M0 -17V3" />
    <path d="M-34 -38V-26A34 8 0 0 0 34 -26V-38" />
    <ellipse cx={0} cy={-38} rx={34} ry={8} />
    <path className="layers-fine" d={`${mesh}M-32 -40.6H32M-34 -38H34M-32 -35.4H32`} />
    <g className="layers-grains">
      <circle cx={-13} cy={-41} r={3.6} />
      <circle cx={2} cy={-43} r={4.4} />
      <circle cx={14} cy={-40} r={3} />
    </g>
    <g className="layers-dot">
      <circle cx={-10} cy={-12} r={1.1} />
      <circle cx={8} cy={-9} r={1.1} />
      <circle cx={-3} cy={-5} r={1.1} />
      <circle cx={13} cy={-14} r={1.1} />
      <circle cx={-15} cy={-3} r={1.1} />
    </g>
  </g>,
  // a signpost
  <g key="post">
    <ellipse cx={0} cy={0} rx={12} ry={2.8} />
    <path d="M-1.8 0V-54H1.8V0" />
    <circle cx={0} cy={-55.5} r={2.6} />
    <path className="layers-arm" d="M-5 -50H25L31 -44.5L25 -39H-5Z" />
    <path d="M5 -35H-24L-30 -29.5L-24 -24H5Z" />
    <path d="M-5 -20H17L22 -15.5L17 -11H-5Z" />
    <path className="layers-fine" d="M1 -44.5H20M-19 -29.5H0M1 -15.5H12" />
  </g>,
  // a box with one place for each shape
  <g key="box">
    <path d="M-36 -32L-25 -40H43L32 -32Z" />
    <path d="M32 -32L43 -40V-7L32 0Z" />
    <path d="M-36 -32H32V0H-36Z" />
    <path className="layers-fine" d="M-14 -32V0M10 -32V0" />
    <circle className="layers-shape" cx={-25} cy={-16} r={7} />
    <path className="layers-shape" d="M-8.5 -22.5H4.5V-9.5H-8.5Z" />
    <path className="layers-shape" d="M21 -23.5L28 -10H14Z" />
  </g>,
  // two wheels, one movement
  <g key="gears">
    <path d="M-20 0L-9 -27L2 0M14 0L23.5 -15.5L33 0M-28 0H40" />
    <g transform="translate(-9 -28)">
      <g className="layers-wheel">
        <path d={bigGear} />
        <circle r={13} className="layers-fine" />
        <path className="layers-fine" d="M0 -13V-4M0 4V13M-13 0H-4M4 0H13" />
        <circle r={4} />
      </g>
    </g>
    <g transform="translate(23.4 -17.4)">
      <g className="layers-wheel" data-small="">
        <path d={smallGear} />
        <circle r={3} />
      </g>
    </g>
  </g>,
  // a balance
  <g key="balance">
    <path d="M-13 0H13L8 -4.5H-8Z" />
    <path d="M-1.6 -4.5V-48H1.6V-4.5" />
    <g className="layers-beam">
      <path d="M-30 -46.5Q-15 -50 0 -47Q15 -50 30 -46.5" />
    </g>
    <g className="layers-pan">
      <path className="layers-fine" d="M-30 -46L-40 -20M-30 -46L-20 -20" />
      <path d="M-42 -20H-18Q-20 -11 -30 -11T-42 -20Z" />
    </g>
    <g className="layers-pan" data-right="">
      <path className="layers-fine" d="M30 -46L20 -20M30 -46L40 -20" />
      <path d="M18 -20H42Q40 -11 30 -11T18 -20Z" />
    </g>
    <circle cx={0} cy={-49} r={3} />
  </g>,
  // the database, and the letter tied to it
  <g key="data">
    {[0, 1, 2].map((k) => (
      <g key={k} transform={`translate(-12 ${-k * 15.5})`}>
        <path d="M-25 -14V-3A25 6 0 0 0 25 -3V-14" />
        <ellipse cx={0} cy={-14} rx={25} ry={6} />
        <circle className="layers-dot" cx={-18} cy={-4.6} r={1.2} />
      </g>
    ))}
    <g className="layers-letter">
      <path d="M19 -21H45V-3H19Z" />
      <path className="layers-fine" d="M19 -21L32 -10.5L45 -21" />
    </g>
  </g>,
];
