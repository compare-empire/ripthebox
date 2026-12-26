"use client";

import { PremiumMenu } from "@/components/plans/PremiumMenu";
import { usePremium } from "@/components/Premium";

// Premium in the header (owner, 2026-12-25: a drop-down with every feature, on phones too). This site has no phone menu, so on a
// phone the account stands at the top of the same list. One button for every width (owner, 2026-12-26: it glitched on phones).
export function HeaderPremium() {
  const v = usePremium();
  const signedIn = v.status === "member" || v.status === "free";
  return <PremiumMenu extra={<><a href="/account">{signedIn ? "My account" : "Sign in"}</a><a href="/guides">Guides</a></>} />;
}
