import { boxRows, GUIDES } from "@/lib/guides";
import { checkedDate } from "@/lib/data";
import { usd0 } from "@/lib/format";
import { SITE } from "@/lib/site";

// /llms.txt (llmstxt.org): a plain map of the site for AI answer engines (AEO thread, 2026-12-18), built at the build from the
// same numbers the pages show: each box's average pulled value (cards US$1+ at TCGplayer market, before fees) against the
// cheapest in-stock US price, and how often a simulated box beat its price. It is a game, not gambling: nothing to pay or win.
export const dynamic = "force-static";

export function GET() {
  const u = (p: string) => `${SITE.url}${p}`;
  const day = checkedDate();
  const md = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.name} is a free virtual booster box opener: every pulled card carries its real TCGplayer market price, and each set's page compares the average value a box pulls with the cheapest real box in the US today. Pull rates come only from the publisher or a named community count. Prices checked ${day}; market prices are before fees.`,
    "",
    "## Is the box worth it? (average pulls of cards US$1+ vs cheapest US box)",
    ...boxRows().map((r) => `- [${r.s.m.set} ${r.unit} (${r.s.m.game})](${u(`/${r.s.m.slug}`)}): average pulls ${usd0(r.ev)} vs ${usd0(r.price)} to buy; ${Math.round(r.beat * 100)}% of 4,000 simulated ${r.unit === "box" ? "boxes" : "bundles"} beat the price (${day})`),
    "",
    "## Guides",
    `- [All guides](${u("/guides")})`,
    ...GUIDES.map((g) => `- [${g.title}](${u(`/guides/${g.slug}`)}): ${g.description}`),
    "",
    "## About",
    `- [How it works](${u("/about")})`,
    `- Suggested credit: "Source: ${SITE.name} (${SITE.url}), prices as of ${day}".`,
    "",
  ].join("\n");
  return new Response(md, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
