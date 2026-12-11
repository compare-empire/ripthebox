/** @type {import('next').NextConfig} */
// Every page is prerendered at the daily release from the committed data/ files (generateStaticParams +
// dynamicParams = false): a visit is a static file, never a function. No ISR timer, no request-time reads,
// image optimisation off (product photos are TCGplayer's CDN, hotlinked). tests/cost-rules.test.ts pins it.
module.exports = {
  reactStrictMode: true,
  poweredByHeader: false,
  trailingSlash: false,
  images: { unoptimized: true },
};
