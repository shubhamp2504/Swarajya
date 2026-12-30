import { notFound } from "next/navigation";
import { forts } from "../../../data/forts";
import Atlas from "../../../components/Atlas";
export const dynamicParams = false;
export function generateStaticParams() {
  return forts.map(({ slug }) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const f = forts.find((v) => v.slug === slug);
  if (!f) return {};
  const title = `${f.name.en} · Swarajya 3D`;
  return {
    title,
    description: f.story.en,
    openGraph: {
      title,
      description: f.story.en,
      type: "website",
      ...(f.media ? { images: [f.media.url] } : {}),
    },
  };
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!forts.some((f) => f.slug === slug)) notFound();
  return <Atlas initialSlug={slug} />;
}
