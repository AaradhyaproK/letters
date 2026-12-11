import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { DEMO_WEBSITES, TEMPLATES } from "@/lib/constants";
import { SurpriseRenderer } from "@/components/surprise/SurpriseRenderer";

interface PageProps {
  params: { template: string };
}

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ template: t.id }));
}

export function generateMetadata({ params }: PageProps): Metadata {
  const tpl = TEMPLATES.find((t) => t.id === params.template);
  if (!tpl) return {};
  return {
    title: `${tpl.name} Template — Live Demo`,
    description: tpl.description,
    alternates: { canonical: `/templates/${tpl.id}` },
    openGraph: {
      title: `${tpl.name} — LoveLink Template`,
      description: tpl.description,
      images: [tpl.previewImage],
    },
  };
}

export default function TemplateDemoPage({ params }: PageProps) {
  const tpl = TEMPLATES.find((t) => t.id === params.template);
  if (!tpl) notFound();

  const demoWebsite = DEMO_WEBSITES[tpl.demoSlug];
  if (!demoWebsite) notFound();

  return <SurpriseRenderer slug={tpl.demoSlug} initialWebsite={demoWebsite} />;
}
