import { ContentFooter, ContentHeader } from "@/components/content/ContentPage";
import GuideCards from "@/components/home/GuideCards";
import { articleCards, frameworkCards, roleCards } from "@/lib/seo/cards";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata(
  "Prioritization and Build vs. Buy Guides",
  "Guides to RICE, ICE, MoSCoW, Kano, Cost of Delay and build vs. buy for product managers, program managers, engineering leaders, CTOs and CPOs.",
  "/guides",
);

export default function Page() {
  const groups = [
    { heading: "Prioritization frameworks", cards: frameworkCards },
    { heading: "Build vs. buy", cards: articleCards, wide: true },
    { heading: "By role", cards: roleCards },
  ];
  return (
    <>
      <ContentHeader />
      <div style={{ maxWidth: 1100, width: "100%", margin: "0 auto", padding: "40px 20px 0" }}>
        <h1 style={{ fontFamily: "var(--font-heading)", fontSize: "clamp(28px, 5vw, 38px)", fontWeight: 700, lineHeight: 1.2 }}>Prioritization and build vs. buy guides</h1>
        {groups.map((g) => (
          <section key={g.heading}>
            <h2 style={{ fontFamily: "var(--font-heading)", fontSize: 24, fontWeight: 700, margin: "36px 0 14px" }}>{g.heading}</h2>
            <GuideCards cards={g.cards} wide={g.wide} />
          </section>
        ))}
      </div>
      <ContentFooter />
    </>
  );
}
