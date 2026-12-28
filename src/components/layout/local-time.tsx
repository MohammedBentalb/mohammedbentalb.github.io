"use client";

import { useEffect, useState } from "react";

import { site } from "@/content/site";

const format = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: site.timezone,
});

// Renders nothing on the server (time would be stale in a static page), then ticks every 30s.
export function LocalTime() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);

  return <time className="tabular-nums text-ink">{now ? format.format(now) : "--:--"}</time>;
}
