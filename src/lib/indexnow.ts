// IndexNow: tells Bing which pages to read again. Yahoo, DuckDuckGo and Copilot answer from Bing's index too. Google does not take it.
// The key is public by design: an engine fetches it from /indexnow.txt (src/app/indexnow.txt/route.ts) to see that a ping for this
// host is ours, and it grants nothing else. Pure: scripts/indexnow-submit.ts does the network, tests/indexnow.test.ts pins it.
export const INDEXNOW_KEY = "4749fc2b0cfac1ee4b78eb2dbf86c6b5";

/** A page is sent again after this many days. Its prices change daily, but Bing asks for changes, not the whole sitemap every day. */
export const REFRESH_DAYS = 7;

/** The day each URL was last sent (ISO), kept between runs in the Actions cache. */
export type Sent = Record<string, string>;

/** What a run sends: pages never sent, then those last sent REFRESH_DAYS ago or more. */
export function pickUrls(urls: readonly string[], sent: Sent, today: string): string[] {
  const cutoff = new Date(Date.parse(`${today}T00:00:00Z`) - REFRESH_DAYS * 86_400_000).toISOString().slice(0, 10);
  return [...urls.filter((u) => !sent[u]), ...urls.filter((u) => sent[u] && sent[u] <= cutoff)];
}
