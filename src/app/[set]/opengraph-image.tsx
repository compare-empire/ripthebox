// A set's link picture: its box and its two dearest cards (lib/link-picture.tsx). Drawn at the daily build, one file per set.
import { notFound } from "next/navigation";
import { liveSets, setBySlug } from "@/lib/data";
import { PICTURE, setPicture } from "@/lib/link-picture";

export const alt = "The booster box and the dearest cards in it, with today's box price and what an average box pulls";
export const size = PICTURE;
export const contentType = "image/jpeg";

export const dynamicParams = false;
export function generateStaticParams() {
  return liveSets().map((s) => ({ set: s.m.slug }));
}

export default function Image({ params }: { params: { set: string } }) {
  const s = setBySlug(params.set);
  if (!s) notFound();
  return setPicture(s);
}
