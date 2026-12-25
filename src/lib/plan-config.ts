// What the plan page, the Premium menu and the Gold tools say on THIS site (lib/plans.ts holds what every site shares).
// Only what really ships is listed: this site has no alerts or saved lists of its own, so no plan claims them here.
import { SITE } from "@/lib/site";
import type { CompareGroup, PlanFeature } from "./plans";

export const PLAN_SITE = {
  key: "rtb",
  name: SITE.name,
  headline: "Know when to buy, and when to wait",
  subline: "Daily price tools for the real boxes, packs and bundles behind our virtual ones, built from the real prices of independent US stores.",
  independence: "We don't sell cards. Opening virtual boxes stays free for everyone.",
  plansHref: "/premium",
  toolHref: (id: string, _region?: string) => `/premium/${id}`,
  dataUrl: (market: string) => `/gold/gold-${market}.json`,
  itemHref: (href: string, _region?: string) => href,
  kinds: ["sealed"] as const,
  silver: [
    { name: "No Pop-ups", line: "Not one pop-up ad on any of our sites", icon: "shield", href: "/premium" },
    { name: "One Membership", line: "Silver counts on every one of our sites with Premium", icon: "star", href: "/account" },
  ] satisfies PlanFeature[] as PlanFeature[],
  bullets: {
    bronze: ["Open every virtual box and pack", "A new daily pack", "Real card and box prices", "Top rows of every Premium tool"],
    silver: ["No pop-up ads", "One membership for all our sites with Premium", "200 price alerts on our price comparison sites", "Supports a free, independent site"],
    gold: ["Everything in Silver", "Movers Board and Momentum Score", "Vanishing Stock and Price Gaps", "Floor Finder, Steady Climbers, Budget Risers", "Set Heat and Store Match-up", "CSV download of every list"],
    diamond: ["Everything in Gold", "Your prices ranked against every rival", "Stock Gaps: what you should be selling", "Refreshed after every price import", "Verified mark on your store"],
  },
  compare: [
    {
      title: "Packs and prices",
      rows: [
        { name: "Every virtual box and pack", cells: [true, true, true, true] },
        { name: "The daily pack", cells: [true, true, true, true] },
        { name: "Real card prices and the cheapest box today", cells: [true, true, true, true] },
        { name: "No pop-up ads", cells: [false, true, true, true] },
      ],
    },
  ] as CompareGroup[],
};
