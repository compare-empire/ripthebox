// One set's pack model and card prices as a static file, for the daily pack: the browser fetches only the day's own set.
import { NextResponse } from "next/server";
import { liveSets, setBySlug } from "@/lib/data";

export const dynamic = "force-static";
export const dynamicParams = false;
export function generateStaticParams() {
  return liveSets().map((s) => ({ set: `${s.m.slug}.json` }));
}

export function GET(_: Request, { params }: { params: { set: string } }) {
  const s = setBySlug(params.set.replace(/\.json$/, ""));
  return s ? NextResponse.json({ m: s.m, d: s.d }) : NextResponse.json({}, { status: 404 });
}
