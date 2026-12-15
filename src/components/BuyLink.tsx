"use client";
import { useEffect } from "react";
import { track } from "@vercel/analytics";

/** One listener for every buy link on the page (a[data-src]): a buy_click event per click. Plain anchors keep the
 *  prerendered pages small; no per-row client component. */
export function ClickTracker() {
  useEffect(() => {
    const on = (e: MouseEvent) => {
      if (e.button !== (e.type === "auxclick" ? 1 : 0)) return;
      const a = (e.target as Element | null)?.closest?.("a[data-src]") as HTMLAnchorElement | null;
      if (!a) return;
      try {
        track("buy_click", { source: a.dataset.src ?? "", market: a.dataset.mk ?? "", placement: a.dataset.pl ?? "" });
      } catch {}
    };
    document.addEventListener("click", on);
    document.addEventListener("auxclick", on);
    return () => {
      document.removeEventListener("click", on);
      document.removeEventListener("auxclick", on);
    };
  }, []);
  return null;
}

/** An outbound buy link: tagged URL, rel sponsored for paid sources. */
export function BuyLink(props: { href: string; source: string; market: string; placement: string; paid: boolean; className?: string; children: React.ReactNode }) {
  const { href, source, market, placement, paid, className, children } = props;
  return (
    <a href={href} className={className} target="_blank" rel={paid ? "sponsored nofollow noopener" : "nofollow noopener"} data-src={source} data-mk={market} data-pl={placement}>
      {children}
    </a>
  );
}
