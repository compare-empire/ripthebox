"use client";

import { MemberPlans } from "@/components/plans/MemberPlans";

/** /premium on this site: the shared plan page. */
export function SitePlans({ photos }: { photos: { src: string; name: string }[] }) {
  return <MemberPlans photos={photos} views={[{ href: "/account", label: "My account" }]} />;
}
