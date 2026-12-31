import Link from "next/link";
import { ContentCTA, ContentFooter, ContentHeader } from "@/components/content/ContentPage";
import { jsonLd, SITE_URL } from "@/lib/seo";
import Art from "@/components/home/art";
import GuideCards from "@/components/home/GuideCards";
import { allCards } from "@/lib/seo/cards";
import type { Guide } from "@/lib/seo/site";

const h2 = { fontFamily: "var(--font-heading)", fontSize: 24, fontWeight: 700, lineHeight: 1.3, margin: "40px 0 12px" } as const;
const p = { fontSize: 16, lineHeight: 1.75, color: "var(--text-body)", marginBottom: 14 } as const;
const link = { color: "var(--brand-accent)", fontWeight: 500 } as const;

export default function GuidePage({ guide, path, cta }: { guide: Guide; path: string; cta: { href: string; label: string; heading: string } }) {
  const url = `${SITE_URL}${path}`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", headline: guide.h1, description: guide.description, url, mainEntityOfPage: url, datePublished: "2026-12-31", dateModified: "2026-12-31", author: { "@type": "Organization", name: "Build or Buy" }, publisher: { "@id": `${SITE_URL}/#organization` } },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${SITE_URL}/guides` },
        { "@type": "ListItem", position: 3, name: guide.nav, item: url },
      ] },
      { "@type": "FAQPage", mainEntity: guide.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
      <ContentHeader />
      <article style={{ maxWidth: 740, width: "100%", margin: "0 auto", padding: "40px 20px 0" }}>
        <nav aria-label="Breadcrumb" style={{ fontSize: 13, marginBottom: 16, color: "var(--text-muted)" }}>
          <Link href="/" style={link}>Home</Link> / <Link href="/guides" style={link}>Guides</Link> / {guide.nav}
        </nav>
        <div style={{ borderRadius: 18, overflow: "hidden", marginBottom: 24, background: "var(--art-bg)" }}>
          <div style={{ maxWidth: 380, margin: "0 auto" }}><Art name={guide.slug} /></div>
        </div>
        <h1 style={{ fontFamily: "var(--font-heading)", fontSize: "clamp(28px, 5vw, 36px)", fontWeight: 700, lineHeight: 1.2, marginBottom: 16 }}>{guide.h1}</h1>
        <p style={{ ...p, fontSize: 18 }}>{guide.intro}</p>
        {guide.sections.map((s) => (
          <section key={s.heading}>
            <h2 style={h2}>{s.heading}</h2>
            {s.text?.map((t) => <p key={t} style={p}>{t}</p>)}
            {s.bullets && <ul style={{ ...p, paddingLeft: 22, listStyle: "disc" }}>{s.bullets.map((b) => <li key={b} style={{ marginBottom: 6 }}>{b}</li>)}</ul>}
          </section>
        ))}
        <h2 style={h2}>Frequently asked questions</h2>
        {guide.faq.map((f) => (
          <div key={f.q}>
            <h3 style={{ fontSize: 17, fontWeight: 600, margin: "18px 0 6px" }}>{f.q}</h3>
            <p style={p}>{f.a}</p>
          </div>
        ))}
        <h2 style={h2}>Related guides</h2>
        <GuideCards cards={guide.related.flatMap((r) => allCards.find((c) => c.path === r) ?? [])} />
        <ContentCTA {...cta} />
      </article>
      <ContentFooter />
    </>
  );
}
