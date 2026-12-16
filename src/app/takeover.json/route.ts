// The takeover pop-up's products (components/SiteTakeover.tsx; owner, 2026-12-16: "All sites should have popups"): every live set's
// booster box and pack with TCGplayer's page, photo and market price, newest set first, one static file per build (force-static).
import { liveSets } from "@/lib/data";

export const dynamic = "force-static";

export function GET() {
  const items = liveSets()
    .flatMap((s) => [s.d.box, s.d.pack])
    .flatMap((p) => (p && p.image && p.tcgUrl ? [p] : []))
    .map((p) => ({ id: p.id, name: p.name, image: p.image, tcgUrl: p.tcgUrl, marketCents: p.market ?? null }));
  return Response.json({ items });
}
