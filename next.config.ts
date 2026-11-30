import type { NextConfig } from "next";
import { withIntlayer } from "next-intlayer/server";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The proxy sends `/` to `/{locale}`; the login page is the entry point of every locale.
  redirects: async () => [{ source: "/:locale(fr|en)", destination: "/:locale/login", permanent: false }],
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withIntlayer(nextConfig);
