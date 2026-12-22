import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: process.cwd() },
  async rewrites() {
    const origin = process.env.EXPRESS_ORIGIN || "http://127.0.0.1:3000";
    return [{ source: "/api/:path*", destination: `${origin}/api/:path*` }];
  },
};

export default config;
