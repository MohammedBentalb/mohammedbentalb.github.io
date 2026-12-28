/** Colours the words of a line: text and patterns, types and constants, the functions that are called, the small signs. */
const kinds = ["text", "type", "call", "sign"];
const words = /(`[^`]*`|\/\^.*?\$\/)|(\b(?:[A-Z]\w+|string|number|unknown)\b)|(\b[a-z]\w*(?=\())|([(){}:;,=!]+)/g;
export function paint(line: string) {
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const hit of line.matchAll(words)) {
    const kind = kinds[hit.slice(1).findIndex(Boolean)];
    if (hit.index > at) out.push(line.slice(at, hit.index));
    out.push(
      <span key={hit.index} className={`proof-${kind}`}>
        {hit[0]}
      </span>,
    );
    at = hit.index + hit[0].length;
  }
  out.push(line.slice(at));
  return out;
}
