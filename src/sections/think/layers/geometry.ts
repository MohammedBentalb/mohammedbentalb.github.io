export const ANSWER = 7;
export const PLATES = 7;

export const W = 460;
export const H = 626;
export const CX = 215;
export const HALF_W = 200;
export const HALF_H = 40;
export const DOWN = CX - 108; // where the thread goes down
export const UP = CX + 108; // and where it comes back
const TOP = 108;
export const START = 50;

/** Where a sheet floats. With one layer open the others move closer together, so the whole never grows. */
export const levelOf = (i: number, open: number) => (open >= 0 && open < PLATES ? TOP + i * 68 + (i >= open ? 60 : 0) : TOP + i * 78);

/** A flat sheet seen from the side, with soft corners. */
function sheet(w: number, h: number, soft = 0.09) {
  const corners = [
    [0, -h],
    [w, 0],
    [0, h],
    [-w, 0],
  ];
  const near = (a: number[], b: number[]) => `${(a[0] + (b[0] - a[0]) * soft).toFixed(1)} ${(a[1] + (b[1] - a[1]) * soft).toFixed(1)}`;
  return (
    corners
      .map((c, k) => {
        const before = corners[(k + 3) % 4];
        const after = corners[(k + 1) % 4];
        return `${k ? "L" : "M"}${near(c, before)}Q${c[0]} ${c[1]} ${near(c, after)}`;
      })
      .join("") + "Z"
  );
}
export const face = sheet(HALF_W, HALF_H);
export const inner = sheet(HALF_W - 17, HALF_H - 3.4, 0.07);

function gear(teeth: number, outer: number, root: number) {
  const step = (Math.PI * 2) / teeth;
  const p = (r: number, a: number) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  return (
    Array.from({ length: teeth }, (_, k) => {
      const a = k * step;
      return `${k ? "L" : "M"}${p(root, a - step * 0.29)}L${p(outer, a - step * 0.16)}L${p(outer, a + step * 0.16)}L${p(root, a + step * 0.29)}A${root} ${root} 0 0 1 ${p(root, a + step * 0.71)}`;
    }).join("") + "Z"
  );
}
export const bigGear = gear(14, 23.5, 19);
export const smallGear = gear(7, 13.4, 8.9);
export const mesh = [-27, -18, -9, 0, 9, 18, 27].map((x) => {
  const y = 8 * Math.sqrt(1 - (x / 34) ** 2);
  return `M${x} ${(-38 - y).toFixed(1)}V${(-38 + y).toFixed(1)}`;
}).join("");
