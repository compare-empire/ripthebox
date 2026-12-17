import type { Metadata } from "next";
import Link from "next/link";
import { GUIDES, guidePhotos } from "@/lib/guides";

export const metadata: Metadata = { title: "Guides", description: "Which booster box is worth opening, and box vs bundle: answered from today's card and box prices.", alternates: { canonical: "/guides" } };

export default function Guides() {
  return (
    <>
      <h1>Guides</h1>
      <p className="muted">Buyer questions answered from today&apos;s card prices and box prices.</p>
      <ul className="chase" style={{ gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))" }}>
        {GUIDES.map((g) => (
          <li key={g.slug}>
            <Link href={`/guides/${g.slug}`} prefetch={false}>
              {guidePhotos(g.slug).length > 0 ? (
                <span aria-hidden style={{ display: "flex", gap: 6, alignItems: "center", justifyContent: "center", aspectRatio: "1200/630", padding: 8, borderRadius: 8, background: "#fff", border: "1px solid rgba(0,0,0,.08)" }}>
                  {guidePhotos(g.slug).map((src) => (
                    <img key={src} src={src} alt="" loading="lazy" style={{ flex: "1 1 0", minWidth: 0, height: "100%", objectFit: "contain" }} />
                  ))}
                </span>
              ) : (
                <img src={g.cover} alt={g.alt} width={1200} height={630} loading="lazy" style={{ aspectRatio: "1200/630", objectFit: "cover", width: "100%", height: "auto", borderRadius: 8 }} />
              )}
              <b>{g.title}</b>
            </Link>
            <span className="muted small">{g.description}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
