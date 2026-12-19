import type { Metadata } from "next";
import { AccountPanel } from "@/components/Premium";

export const metadata: Metadata = { title: "Premium", robots: { index: false, follow: true }, alternates: { canonical: "/premium" } };

export default function Page() {
  return (
    <>
      <h1>Premium</h1>
      <AccountPanel />
    </>
  );
}
