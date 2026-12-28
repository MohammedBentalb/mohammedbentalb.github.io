/*
  A printed page, corrected by hand. The code is set on a fixed grid (9px letters, 25px lines on the wide
  layout), so every pen stroke below is drawn against real coordinates: the marks live inside the words they
  belong to, in a box of n letters by one line, and the curves run on a 1200px wide stage around the sheet.
*/

export const LETTER = 9;
export const LINE = 25;

export type NoteId = 1 | 3 | 5 | 9 | 12 | 15;

/** Each stroke is slightly off on purpose: open where the pen lifts, never the same curve twice. */
export const marks: Record<NoteId, { letters: number; d: string }> = {
  // a loose loop round the name and its bracket, started top right
  1: { letters: 10, d: "M70 1.2C49 -3.6 19 -3.6 4 3C-8.4 8.6 -7 20.2 6 24C28 29.6 70 28.8 86 21.8C99.4 15.8 96.6 5.4 80 1.4C69 -1.2 56 -1.6 45 -0.6" },
  // tight loop, it has neighbours above and below
  3: { letters: 5, d: "M35 2C23 -0.8 6 0.2 -1.8 6.4C-8.4 12.4 -4.6 20.6 6.4 23C20 25.8 41 24.6 47.4 17.8C53 11.4 46.4 4.2 33 1" },
  // the whole guard, held by one bracket: drawn from line 5 down to line 7
  5: { letters: 1, d: "M10.2 5.2C6.4 4.6 4.6 7.4 4.9 12.6C5.3 20.4 5.8 26 4.6 32.2C4 35 2.4 36.8 0 37.8C2.8 38.6 4.6 40.8 5 44.4C5.7 51 4.7 57.4 5.2 64.6C5.6 69.4 7.6 71.4 11 70.4" },
  // underlined twice without lifting the pen
  9: { letters: 19, d: "M2 23.4C40 21.2 96 22.6 141 21.4C154 21 168 20.6 170.6 21.4C172 22.6 158 23.6 140 24.4C108 25.8 66 25 37 26.6" },
  // the wavy line that says: look here
  12: { letters: 16, d: "M1 23.8C5 20.6 9 20.8 12.6 23.6C16.4 26.4 20.6 26 24.4 23.2C28.6 20.4 32.4 20.8 36.6 23.6C40.6 26.2 45 25.8 49 23.2C53 20.8 57.4 21 61.4 23.8C65.4 26.4 69.6 26 73.6 23.4C77.8 20.8 82 21.2 86 23.8C90 26.2 94.4 25.8 98.4 23.2C102.4 20.8 106.6 21 110.6 23.8C114.4 26.4 119 26 123 23.6C127.4 21 131.4 21.4 135 23.8C138 25.8 141 26 144.6 24.4" },
  15: { letters: 22, d: "M166 1.2C118 -2.8 50 -2.4 13 2C-7.4 5 -9 17.8 8 22.6C42 28.8 142 29.4 184 23.4C206.4 19.6 205.4 5.4 183 2.2C154 -2 120 -2.6 90 -1.4" },
};

export const notes: { id: NoteId; text: string; side: "left" | "right"; y: number; curve: string }[] = [
  { id: 1, text: "The name says what comes back.", side: "right", y: 58, curve: "M972 57C914 40 868 44 812 52C764 58.6 724 61 680 57" },
  { id: 3, text: "Passed in, so tests can fake it.", side: "left", y: 74, curve: "M230 73C262 66 288 74 310 87C334 101 356 109 387 106.5" },
  { id: 5, text: "Bad input leaves early.", side: "left", y: 218, curve: "M230 217C258 224 292 222 318 208C338 197 350 183 374 182.4" },
  { id: 9, text: "I never wait forever.", side: "right", y: 226, curve: "M972 226C938 218 916 232 893 249C872 264 848 271 817 267.4" },
  { id: 12, text: "A bad status gets its own error.", side: "right", y: 372, curve: "M972 371C916 388 852 381 792 367C742 355.6 700 353 655 344.6" },
  { id: 15, text: "Outside data gets checked first.", side: "left", y: 404, curve: "M230 405C262 399 284 412 304 428C334 452 378 461 414 452C436 446 452 437 460 424.6" },
];

type Bit = string | { k: string } | { mark: NoteId; text: string };
const keyword = (word: string): Bit => ({ k: word });

/** The function as set on the page. `note` says which remark a line belongs to. */
export const code: { indent: 0 | 1 | 2; bits: Bit[]; note?: NoteId }[] = [
  { indent: 0, bits: [keyword("export async function"), " ", { mark: 1, text: "fetchRate(" }], note: 1 },
  { indent: 1, bits: ["currency: string,"] },
  { indent: 1, bits: [{ mark: 3, text: "http:" }, " ", keyword("typeof"), " fetch = fetch,"], note: 3 },
  { indent: 0, bits: ["): Promise<number> {"] },
  { indent: 1, bits: [keyword("if"), " (!/^[A-Z]{3}$/.test(currency)) {"], note: 5 },
  { indent: 2, bits: [keyword("throw new"), " InvalidCurrencyError(currency);"], note: 5 },
  { indent: 1, bits: ["}"], note: 5 },
  { indent: 1, bits: [keyword("const"), " url = `${RATES_URL}/${currency}`;"] },
  { indent: 1, bits: [keyword("const"), " signal = AbortSignal.", { mark: 9, text: "timeout(TIMEOUT_MS)" }, ";"], note: 9 },
  { indent: 1, bits: [keyword("const"), " res = ", keyword("await"), " http(url, { signal });"], note: 9 },
  { indent: 1, bits: [keyword("if"), " (!res.ok) {"], note: 12 },
  { indent: 2, bits: [keyword("throw new"), " ", { mark: 12, text: "RateServiceError" }, "(res.status);"], note: 12 },
  { indent: 1, bits: ["}"], note: 12 },
  { indent: 1, bits: [keyword("const"), " body: unknown = ", keyword("await"), " res.json();"], note: 15 },
  { indent: 1, bits: [keyword("return"), " ", { mark: 15, text: "rateSchema.parse(body)" }, ".rate;"], note: 15 },
  { indent: 0, bits: ["}"] },
];

// a box and a tick each, no two alike
export const checks: { text: string; box: string; tick: string }[] = [
  { text: "The tests cover the unhappy path too.", box: "M3.4 4.2C8 3.4 13.4 3.9 17.6 3.5C17.2 8 17.9 13 17.4 17.6C12.6 17.2 8 18 3.6 17.5C3.9 13 3 8.6 3.6 3.6", tick: "M6 10.4C7.4 11.6 8.6 13.2 9.6 15.2C12 9.4 16 4 21.6 0.4" },
  { text: "Names make sense without a comment.", box: "M4 3.6C8.6 4.2 13 3.3 17.4 3.9C17.9 8.4 17 13 17.6 17.3C13 17.9 8.4 17 3.5 17.7C3 13.2 3.9 8.4 3.3 4", tick: "M5.6 11.4C7.2 12 8.8 13.6 9.8 15.6C11.4 10.6 14.8 5.6 20.2 1.8" },
  { text: "I read my own diff, line by line.", box: "M3.2 3.8C8 3.2 12.8 4 17.9 3.3C17.4 8.2 17.8 12.8 17.2 17.9C12.6 17.4 8.2 17.6 3.8 17.2C3.3 12.8 3.8 8 3.2 3.3", tick: "M6.4 9.8C7.4 11.4 8.4 13 9.2 15.4C12.4 9.8 16.8 5 22.4 2" },
  { text: "No secrets, no debug lines, no dead code.", box: "M3.8 3.3C8.2 3.9 13.2 3.4 17.5 4C17 8.4 17.7 13.2 17.3 17.4C12.8 18 8.2 17.2 3.3 17.8C3.8 13.4 3.2 8.2 3.9 3.8", tick: "M5.4 10.8C7 11.8 8.4 13.4 9.4 15.8C11.6 9.8 15.2 4.4 20.8 0.2" },
  { text: "Slow queries have an index or a reason.", box: "M3.4 4C8.2 3.3 12.8 3.8 17.8 3.7C17.3 8 18 12.8 17.5 17.7C13 17.2 8.6 17.9 3.4 17.4C3.8 12.6 3.1 8.4 3.7 3.4", tick: "M6 11C7.6 12 8.8 13.4 10 15.2C12.2 10 15.8 5.4 21.4 1.6" },
  { text: "I know how to roll it back.", box: "M3.9 3.8C8.4 3.3 13.4 4 17.4 3.4C17.8 8.2 17.2 13.2 17.7 17.5C12.8 17.7 8.4 17.1 3.6 17.6C3.2 13 3.8 8.4 3.4 3.7", tick: "M5.8 10.2C7.2 11.4 8.2 13 9.2 15.6C11.8 10.2 15.6 4.6 22 1" },
];
