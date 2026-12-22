import type { MetadataRoute } from "next";
import { liveSets } from "@/lib/data";
import { SITE } from "@/lib/site";
import { GUIDES } from "@/lib/guides";

export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${SITE.url}${p}`;
  return [{ url: u("/") }, { url: u("/daily") }, { url: u("/about") }, { url: u("/contact") }, { url: u("/guides") }, ...GUIDES.map((g) => ({ url: u(`/guides/${g.slug}`) })), ...liveSets().map((s) => ({ url: u(`/${s.m.slug}`) }))];
}
