import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages.
 *
 * Until Qeepl has its own domain the site lives at
 * https://halinskiy.github.io/qeepl-landing/, so Next.js needs
 * basePath "/qeepl-landing" for routes and assets. On a custom domain set
 * BASE_PATH to "" (and add public/CNAME); src/lib/base-path.ts reads the
 * same value for plain <a>/<img> URLs, metadata and the manifest.
 *
 * `trailingSlash: true` matches GitHub Pages' "folder + index.html" layout
 * (/install/, /privacy-policy/, /terms/).
 */
const BASE_PATH = "/qeepl-landing";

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
