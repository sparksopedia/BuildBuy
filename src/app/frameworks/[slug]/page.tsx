import { notFound } from "next/navigation";
import GuidePage from "@/components/content/GuidePage";
import { FRAMEWORK_GUIDES, pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => FRAMEWORK_GUIDES.map((f) => ({ slug: f.slug }));

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const g = FRAMEWORK_GUIDES.find((f) => f.slug === slug);
  return g ? pageMetadata(g.title, g.description, `/frameworks/${g.slug}`) : {};
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const g = FRAMEWORK_GUIDES.find((f) => f.slug === slug);
  if (!g) notFound();
  return <GuidePage guide={g} path={`/frameworks/${g.slug}`} cta={{ href: "/#framework-create", label: "Create a framework →", heading: `Run ${g.nav} with your team` }} />;
}
