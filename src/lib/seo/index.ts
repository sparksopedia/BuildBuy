import type { Metadata } from "next";
import { FRAMEWORK_GUIDES } from "./frameworks";
import { ROLES } from "./roles";
import { SITE_URL } from "./site";

export { FRAMEWORK_GUIDES, ROLES, SITE_URL };

export const ARTICLES = [
  { path: "/build-vs-buy-framework", label: "Build vs. Buy Framework" },
  { path: "/build-vs-buy-template", label: "Build vs. Buy Template" },
  { path: "/make-or-buy-decision", label: "Make or Buy Decision" },
];

export const LINKS = [
  ...ROLES.map((g) => ({ path: `/for/${g.slug}`, label: `For ${g.nav}` })),
  ...FRAMEWORK_GUIDES.map((g) => ({ path: `/frameworks/${g.slug}`, label: g.nav })),
  ...ARTICLES,
];

export function pageMetadata(title: string, description: string, path: string): Metadata {
  const url = `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: "article", siteName: "Build or Buy", images: ["/opengraph-image"] },
    twitter: { card: "summary_large_image", title, description, images: ["/twitter-image"] },
  };
}

// Escape "<" so content can never close the script tag early.
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
