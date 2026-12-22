import type { Metadata } from "next";
import { Daily } from "@/components/Daily";
import { dailySets } from "@/lib/data";

export const metadata: Metadata = {
  title: "Daily pack: pick one of three, free, every day",
  description: "Three sealed packs a day, the same three for everyone. Pick one, open it with real card prices, keep your streak and build a binder.",
  alternates: { canonical: "/daily" },
};

export default function DailyPage() {
  return (
    <>
      <h1>Daily pack</h1>
      <p className="lede">Three sealed packs, the same three for everyone. Pick one. Tomorrow it is a new set.</p>
      <Daily sets={dailySets()} />
      <h2>How it works</h2>
      <p>
        Each pack follows its set&apos;s real pull rates, and every card shows today&apos;s TCGplayer market price. Cards worth $1 or
        more go into your binder. Your streak and your binder are kept in this browser only: no account, nothing to pay and nothing to win.
      </p>
    </>
  );
}
