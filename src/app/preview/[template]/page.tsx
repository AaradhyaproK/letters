import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RoyalGatewayStudioFrame } from "@/components/preview/RoyalGatewayStudioFrame";
import { TEMPLATES } from "@/lib/constants";

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ template: t.id }));
}

export function generateMetadata({
  params,
}: {
  params: { template: string };
}): Metadata {
  const tpl = TEMPLATES.find((t) => t.id === params.template);
  return {
    title: tpl ? `${tpl.name} Studio Preview` : "Studio Preview",
    robots: { index: false, follow: false },
  };
}

export default function DynamicTemplatePreviewPage({
  params,
}: {
  params: { template: string };
}) {
  const tpl = TEMPLATES.find((t) => t.id === params.template);
  if (!tpl) notFound();
  return <RoyalGatewayStudioFrame demoSlug={tpl.demoSlug} />;
}
