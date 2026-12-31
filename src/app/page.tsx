import type { Metadata } from "next";
import BuildBuyApp from "@/components/BuildBuyApp";
import { jsonLd, SITE_URL } from "@/lib/seo";
import { HOME_FAQ } from "@/lib/seo/home-faq";

export const metadata: Metadata = {
  alternates: { canonical: SITE_URL },
};

const faq = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faq) }} />
      <BuildBuyApp />
    </>
  );
}
