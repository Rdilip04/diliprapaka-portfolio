import type { NextConfig } from "next";
import path from "node:path";
import { CV } from "./lib/contact";

const nextConfig: NextConfig = {
  // Pin the workspace root to this project so Next doesn't infer the parent
  // directory (a stray lockfile lives in the home folder).
  turbopack: {
    root: path.resolve(__dirname),
  },
  // Short addresses to type or put on an application. Not permanent, so a
  // browser never holds on to an old CV.
  redirects: async () =>
    [
      ["/cv", CV],
      ["/resume", CV],
      ["/work", "/#work"],
      ["/about", "/#about"],
      ["/contact", "/#contact"],
    ].map(([source, destination]) => ({ source, destination, permanent: false })),
};

export default nextConfig;
