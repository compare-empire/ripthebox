import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to reach the people behind Rip the Box: a wrong price, a missing set, a pull-rate source or a partnership.",
  alternates: { canonical: "/contact" },
};

export default function Contact() {
  return (
    <>
      <h1>Contact Rip the Box</h1>
      <p>
        Email <a href={`mailto:${SITE.email}?subject=Rip%20the%20Box`}>{SITE.email}</a>. We read every message, usually within a few
        days.
      </p>
      <h2>Good reasons to write</h2>
      <ul>
        <li>A card or box price looks wrong (tell us the set and the card).</li>
        <li>A set you want to open is missing.</li>
        <li>You know a better published source for a set&apos;s pull rates.</li>
        <li>You run a store or a creator channel and want to work with us.</li>
      </ul>
      <p>
        How packs are built and where every pull rate comes from is on <Link href="/about" prefetch={false}>How it works</Link>.
      </p>
    </>
  );
}
