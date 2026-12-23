import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

// Shared Open Graph card: big wide title on warm black with the oxblood accent. Fonts are read from disk at build time.
export async function renderOg({ title, subtitle }: { title: string; subtitle: string }) {
  const [display, sans] = await Promise.all([
    readFile(join(process.cwd(), "src/fonts/og-display.woff")),
    readFile(join(process.cwd(), "src/fonts/og-sans.woff")),
  ]);

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0e0b09", color: "#f3eee7" }}>
        <div style={{ fontFamily: "Sans", fontSize: 30, opacity: 0.8 }}>Mohammed Bentalb</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontFamily: "Display", fontSize: 190, lineHeight: 0.85, textTransform: "uppercase", letterSpacing: -2 }}>{title}</div>
          <div style={{ fontFamily: "Sans", fontSize: 36, marginTop: 28, maxWidth: 900, opacity: 0.9 }}>{subtitle}</div>
        </div>
      </div>
    ),
    {
      ...ogSize,
      fonts: [
        { name: "Display", data: display, weight: 900, style: "normal" },
        { name: "Sans", data: sans, weight: 400, style: "normal" },
      ],
    },
  );
}
