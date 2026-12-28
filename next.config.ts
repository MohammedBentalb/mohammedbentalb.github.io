import type { NextConfig } from "next";

/*
  The site is fully static: `next build` writes plain HTML, CSS, JS and images to /out,
  which GitHub Pages serves as is (see .github/workflows/deploy.yml).
*/
const nextConfig: NextConfig = {
  output: "export",
  // Pages has no image server; the photos in /public are already sized and compressed.
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
