import type { Principle } from "@/content/think/principles";

type Kind = "word" | "key" | "text" | "note" | "mark" | "space";
type Token = { text: string; kind: Kind; pair?: number };
export type Line = { indent: number; tokens: Token[]; kept: boolean; fresh: boolean };

const keywords = new Set(
  "async await class const constructor extends for function if implements interface let new private protected public return static throw final self this true false never void".split(" "),
);
const pattern = /(\/\/.*$)|(`[^`]*`|"[^"]*"|'[^']*')|(\$?[A-Za-z_]\w*)|(\d[\d_]*)|(\s+)|([^\w\s"'`$]+|.)/g;

function readLine(source: string): Line {
  const code = source.trimStart();
  const tokens: Token[] = [];
  for (const [text, note, string, word, number, space] of code.matchAll(pattern)) {
    if (note || string) {
      // split at the spaces, so a long comment or string can wrap on a phone
      for (const part of text.split(/(\s+)/)) if (part) tokens.push({ text: part, kind: part.trim() ? (note ? "note" : "text") : "space" });
    } else tokens.push({ text, kind: space ? "space" : number ? "text" : word ? (keywords.has(word) ? "key" : "word") : "mark" });
  }
  return { indent: source.length - code.length, tokens, kept: false, fresh: tokens.some((t) => /\w/.test(t.text)) };
}

const words = (line: Line) => line.tokens.filter((t) => t.kind !== "space");
const size = (tokens: Token[]) => tokens.reduce((n, t) => n + t.text.length, 0);

/** The longest run of words two lines have in common, in order. */
function shared(a: Token[], b: Token[]): [Token, Token][] {
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  const same = (i: number, j: number) => a[i].text === b[j].text;
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      best[i][j] = same(i, j) ? best[i + 1][j + 1] + a[i].text.length : Math.max(best[i + 1][j], best[i][j + 1]);
  const pairs: [Token, Token][] = [];
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (same(i, j)) pairs.push([a[i++], b[j++]]);
    else if (best[i + 1][j] >= best[i][j + 1]) i++;
    else j++;
  }
  return pairs;
}

/** The longest stretch of those words that is unbroken in both lines. */
function longestRun(pairs: [Token, Token][], a: Token[], b: Token[]) {
  let best: [Token, Token][] = [];
  let run: [Token, Token][] = [];
  for (const pair of pairs) {
    const last = run.at(-1);
    const joined = last && a.indexOf(pair[0]) === a.indexOf(last[0]) + 1 && b.indexOf(pair[1]) === b.indexOf(last[1]) + 1;
    run = joined ? [...run, pair] : [pair];
    if (size(run.map(([x]) => x)) > size(best.map(([x]) => x))) best = run;
  }
  return best;
}

export function compare(principle: Principle) {
  const before = principle.before.map(readLine);
  const after = principle.after.map(readLine);
  let pair = 0;
  const join = (a: Line, b: Line, pairs = shared(words(a), words(b))) => {
    a.kept = b.kept = true;
    for (const [x, y] of pairs) x.pair = y.pair = pair++;
  };
  // the lines that resemble each other most find each other first
  const said = (line: Line) => line.tokens.some((t) => /\w/.test(t.text));
  const met: [number, number][] = [];
  before
    .flatMap((a, i) =>
      after.map((b, j) => {
        const pairs = said(a) && said(b) ? shared(words(a), words(b)) : [];
        return { a, b, i, j, pairs, alike: (2 * size(pairs.map(([x]) => x))) / (size(words(a)) + size(words(b)) || 1) };
      }),
    )
    .sort((x, y) => y.alike - x.alike || Math.abs(x.i - x.j) - Math.abs(y.i - y.j))
    .forEach(({ a, b, i, j, pairs, alike }) => {
      if (a.kept || b.kept) return;
      if (alike > 0.56) {
        join(a, b);
        b.fresh = false; // mostly the same line: it only moves, it is not marked as new
      } else {
        // a new line may still carry one whole phrase over, if it crosses nothing on the way
        const phrase = longestRun(pairs, words(a), words(b));
        if (size(phrase.map(([x]) => x)) < 14 || met.some(([x, y]) => (x - i) * (y - j) < 0)) return;
        join(a, b, phrase);
      }
      met.push([i, j]);
    });
  // closing brackets pair up in reading order
  let from = 0;
  for (const a of before) {
    if (said(a) || !a.tokens.length) continue;
    const j = after.findIndex((b, k) => k >= from && !b.kept && !said(b) && b.tokens.length > 0 && b.tokens[0].text === a.tokens[0].text);
    if (j < 0) continue;
    join(a, after[j]);
    from = j + 1;
  }
  return { before, after };
}

/** Words glued together without a space stay on one line, like in an editor. */
export function groups(line: Line) {
  const out: (Token[] | string)[] = [];
  for (const token of line.tokens) {
    const last = out.at(-1);
    if (token.kind === "space") out.push(token.text);
    else if (Array.isArray(last)) last.push(token);
    else out.push([token]);
  }
  return out;
}
