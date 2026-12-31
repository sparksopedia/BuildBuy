import { notFound } from "next/navigation";
import GuidePage from "@/components/content/GuidePage";
import { pageMetadata, ROLES } from "@/lib/seo";

type Props = { params: Promise<{ role: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => ROLES.map((r) => ({ role: r.slug }));

export async function generateMetadata({ params }: Props) {
  const { role } = await params;
  const g = ROLES.find((r) => r.slug === role);
  return g ? pageMetadata(g.title, g.description, `/for/${g.slug}`) : {};
}

export default async function Page({ params }: Props) {
  const { role } = await params;
  const g = ROLES.find((r) => r.slug === role);
  if (!g) notFound();
  return <GuidePage guide={g} path={`/for/${g.slug}`} cta={{ href: "/", label: "Start your first decision →", heading: "Get your team's view before you decide" }} />;
}
