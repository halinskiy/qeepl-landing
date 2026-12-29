import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages.
 *
 * The site lives at https://qeepl.app (custom domain of GitHub Pages since
 * 29.12.2026, public/CNAME), so there is no base path. Until then it was
 * https://halinskiy.github.io/qeepl-landing/ with basePath "/qeepl-landing";
 * GitHub now redirects that address to the domain. src/lib/base-path.ts
 * reads the same value for plain <a>/<img> URLs, metadata and the manifest.
 *
 * `trailingSlash: true` matches GitHub Pages' "folder + index.html" layout
 * (/install/, /privacy-policy/, /terms/).
 */
const BASE_PATH = "";

const config: NextConfig = {
  reactStrictMode: true,
  output: "export",
  trailingSlash: true,
  basePath: BASE_PATH || undefined,
  assetPrefix: BASE_PATH || undefined,
  env: {
    NEXT_PUBLIC_BASE_PATH: BASE_PATH,
  },
  images: {
    unoptimized: true,
  },
};

export default config;
