export const SITE_URL = "https://buildorbuy.app";

export type Guide = {
  slug: string;
  nav: string;
  title: string; // <title>, the site name is appended by the layout
  description: string;
  h1: string;
  intro: string;
  sections: { heading: string; text?: string[]; bullets?: string[] }[];
  faq: { q: string; a: string }[];
  related: string[]; // paths
};
