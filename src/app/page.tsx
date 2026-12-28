import { Hero } from "@/sections/hero";
import { Intro } from "@/sections/intro";

// Fully static: rendered once at build time and served from the CDN.
export default function HomePage() {
  return (
    <>
      <Hero />
      <Intro />
    </>
  );
}
