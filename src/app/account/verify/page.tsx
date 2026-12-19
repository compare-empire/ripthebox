import type { Metadata } from "next";
import { VerifyLink } from "@/components/Premium";

export const metadata: Metadata = { title: "Signing you in", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <>
      <h1>Signing you in</h1>
      <VerifyLink />
    </>
  );
}
