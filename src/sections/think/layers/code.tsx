const keywords = new Set("abstract array catch class final fn function if new public private readonly return self static string throw try use void null".split(" "));
const pattern = /(\/\/.*$)|('[^']*')|(\$?[A-Za-z_]\w*)|(\d+)|(\s+)|([^\w\s'$]+)/g;

export function Code({ lines }: { lines: string[] }) {
  return (
    <pre className="layers-code">
      <code>
        {lines.map((line, i) => {
          const text = line.trimStart();
          return (
            <span key={i} className="layers-row" style={{ "--in": line.length - text.length } as React.CSSProperties}>
              {[...text.matchAll(pattern)].map(([word, note, string, name, number], k) => {
                const kind = note ? "note" : string || number ? "text" : name && keywords.has(name) ? "key" : undefined;
                return kind ? (
                  <span key={k} data-kind={kind}>
                    {word}
                  </span>
                ) : (
                  word
                );
              })}
              {"\n"}
            </span>
          );
        })}
      </code>
    </pre>
  );
}
