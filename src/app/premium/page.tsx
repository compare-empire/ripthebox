import type { Metadata } from "next";
import { SITE } from "@/lib/site";
import { SitePlans } from "@/components/premium/SitePlans";
import { planPhotos } from "@/lib/plan-photos";
import { PREMIUM_PRICE_LINE } from "@/lib/premium-member";

// Premium (owner, 2026-12-25: Bronze, Silver, Gold and Diamond, one page of plans; DECISIONS.md). Static; the browser asks the shared
// account service who is signed in. Every price on this site stays free. Only what really ships is listed (lib/plan-config.ts).
export const metadata: Metadata = {
  title: "Premium: Silver, Gold and Diamond plans",
  description: `Premium for ${SITE.name}: no pop-ups, and Gold tools that show what is moving in price or selling out. ${PREMIUM_PRICE_LINE}.`,
  alternates: { canonical: "/premium" },
  robots: { index: false, follow: true },
};

export default function PremiumPage() {
  return (
    <div className="plan-page">
      <SitePlans photos={planPhotos()} />
      <p className="plan-foot">
        Every price here is free for everyone. Premium does not change which stores are shown or in what order. Questions? <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
      </p>
    </div>
  );
}
