import type { Metadata } from "next";
import { AccountPanel } from "@/components/Premium";

export const metadata: Metadata = { title: "Account and Premium", robots: { index: false, follow: true }, alternates: { canonical: "/account" } };

export default function Page() {
  return (
    <>
      <h1>Account and Premium</h1>
      <AccountPanel />
    </>
  );
}
