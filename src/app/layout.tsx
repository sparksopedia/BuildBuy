import type { Metadata, Viewport } from "next";
import { DM_Sans, Fraunces, JetBrains_Mono } from "next/font/google";
import Analytics from "@/components/Analytics";
import ThemeProvider from "@/components/ThemeProvider";
import CookieConsent from "@/components/CookieConsent";
import "./globals.css";

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-dm-sans",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-fraunces",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const SITE_URL = "https://buildorbuy.app";
const SITE_NAME = "Build or Buy";
const DEFAULT_TITLE =
  "Build or Buy — Free Build vs. Buy & Prioritization Tool";
const DEFAULT_DESCRIPTION =
  "Free build vs. buy and prioritization tool for product and technology leaders. Score with RICE, ICE, MoSCoW, Kano and more, and see where your team agrees.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s | Build or Buy",
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  generator: "Next.js",
  keywords: [
    "build vs buy", "build or buy", "make or buy decision", "build vs buy framework",
    "prioritization framework", "RICE scoring", "ICE scoring", "MoSCoW method", "Kano model", "cost of delay",
    "product management prioritization tool", "program management decision tool",
    "CTO build vs buy", "VP engineering decision framework", "chief product officer portfolio prioritization",
  ],
  authors: [{ name: "Build or Buy" }],
  creator: "Build or Buy",
  publisher: "Build or Buy",
  category: "business",
  classification: "Business Decision Tools",
  referrer: "origin-when-cross-origin",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description:
      DEFAULT_DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  themeColor: "#1E293B",
  width: "device-width",
  initialScale: 1,
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      "@id": `${SITE_URL}/#webapp`,
      name: SITE_NAME,
      alternateName: [
        "Build vs Buy Tool",
        "Build or Buy Decision Rubric",
        "Build vs Buy Framework",
      ],
      url: SITE_URL,
      description: DEFAULT_DESCRIPTION,
      applicationCategory: "BusinessApplication",
      applicationSubCategory: "DecisionSupportTool",
      operatingSystem: "Any (web-based)",
      browserRequirements: "Requires JavaScript. Requires HTML5.",
      isAccessibleForFree: true,
      inLanguage: "en-US",
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
      },
      featureList: [
        "Create custom build vs. buy evaluation rubrics",
        "Define custom scoring dimensions",
        "Prioritize with RICE, ICE, MoSCoW, Kano, Cost of Delay, Value vs. Effort and Eisenhower",
        "Collect multi-stakeholder input via shareable code",
        "Aggregate scores across evaluators",
        "Export results as PDF or CSV",
        "Multiple scoring scales: numeric, stars, thumbs, slider",
      ],
      audience: {
        "@type": "Audience",
        audienceType:
          "Product managers, program managers, VPs of Engineering, CTOs, Chief Product Officers, and operations and procurement teams",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: DEFAULT_DESCRIPTION,
      inLanguage: "en-US",
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: `${SITE_URL}/apple-icon`,
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`h-full antialiased ${dmSans.variable} ${fraunces.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('bb-theme');if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme:dark)').matches))document.documentElement.setAttribute('data-theme','dark')}catch(e){}})()`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <a href="#main-content" className="skip-link">Skip to main content</a>
        <ThemeProvider>
          <main id="main-content">
            {children}
          </main>
          <Analytics />
          <CookieConsent />
        </ThemeProvider>
      </body>
    </html>
  );
}
