import type { Metadata } from "next";
import { AccountPanel } from "@/components/Premium";

export const metadata: Metadata = { title: "Your account", robots: { index: false, follow: true }, alternates: { canonical: "/account" } };

export default function Page() {
  return (
    <>
      <h1>Your account</h1>
      <AccountPanel />
    </>
  );
}
