import type { MetadataRoute } from "next";
import { liveSets } from "@/lib/data";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${SITE.url}${p}`;
  return [{ url: u("/") }, { url: u("/about") }, ...liveSets().map((s) => ({ url: u(`/${s.m.slug}`) }))];
}
