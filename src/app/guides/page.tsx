import Link from "next/link";
import { ContentFooter, ContentHeader } from "@/components/content/ContentPage";
import { ARTICLES, FRAMEWORK_GUIDES, pageMetadata, ROLES } from "@/lib/seo";

export const metadata = pageMetadata(
  "Prioritization and Build vs. Buy Guides",
  "Guides to RICE, ICE, MoSCoW, Kano, Cost of Delay and build vs. buy for product managers, program managers, engineering leaders, CTOs and CPOs.",
  "/guides",
);

export default function Page() {
  const groups = [
    { heading: "By role", items: ROLES.map((g) => ({ path: `/for/${g.slug}`, label: g.nav, text: g.description })) },
    { heading: "Prioritization frameworks", items: FRAMEWORK_GUIDES.map((g) => ({ path: `/frameworks/${g.slug}`, label: g.nav, text: g.description })) },
    { heading: "Build vs. buy", items: ARTICLES.map((a) => ({ ...a, text: "" })) },
  ];
  return (
    <>
      <ContentHeader />
      <div style={{ maxWidth: 740, width: "100%", margin: "0 auto", padding: "40px 20px 0" }}>
        <h1 style={{ fontFamily: "var(--font-heading)", fontSize: 34, fontWeight: 700, lineHeight: 1.2 }}>Prioritization and build vs. buy guides</h1>
        {groups.map((g) => (
          <section key={g.heading}>
            <h2 style={{ fontFamily: "var(--font-heading)", fontSize: 24, fontWeight: 700, margin: "36px 0 12px" }}>{g.heading}</h2>
            <ul style={{ listStyle: "none" }}>
              {g.items.map((i) => (
                <li key={i.path} style={{ marginBottom: 16 }}>
                  <Link href={i.path} style={{ color: "var(--brand-accent)", fontWeight: 600, fontSize: 17 }}>{i.label}</Link>
                  {i.text && <p style={{ fontSize: 14, lineHeight: 1.6, color: "var(--text-body)" }}>{i.text}</p>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <ContentFooter />
    </>
  );
}
