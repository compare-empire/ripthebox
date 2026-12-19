/** @type {import('next').NextConfig} */
// Every page is prerendered at the daily release from the committed data/ files (generateStaticParams +
// dynamicParams = false): a visit is a static file, never a function. No ISR timer, no request-time reads,
// image optimisation off (product photos are TCGplayer's CDN, hotlinked). tests/cost-rules.test.ts pins it.
module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  images: { unoptimized: true },
  async redirects() {
    return [
      // The Vercel project alias ripthebox.vercel.app 308s to https://ripthebox.com (AEO audit, 2026-12-18: it served the whole
      // site as a duplicate host). Only the project's own alias: deployment URLs keep serving, and /api/* is never redirected.
      { source: "/", has: [{ type: "host", value: "ripthebox\\.vercel\\.app" }], destination: "https://ripthebox.com/", permanent: true },
      { source: "/:path((?!api/).+)", has: [{ type: "host", value: "ripthebox\\.vercel\\.app" }], destination: "https://ripthebox.com/:path", permanent: true },
    ];
  },
};

// Traffic gate (owner, 19 Dec 2026): ads and pop-ups by consistent daily visitors, read once at build (traffic-gate.cjs).
const { trafficGateEnv } = require("./traffic-gate.cjs");
const trafficGateBase = module.exports;
module.exports = async (...args) => {
  const base = typeof trafficGateBase === "function" ? await trafficGateBase(...args) : trafficGateBase;
  const env = await trafficGateEnv("rtb");
  return { ...base, env: { ...(base.env || {}), ...env } };
};
// Tests and scripts that read the config's fields directly (redirects, headers) still find them.
if (typeof trafficGateBase === "object") Object.assign(module.exports, trafficGateBase);
