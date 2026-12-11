import type { Metadata } from "next";
import { TEMPLATES } from "@/lib/constants";
import { getWebsiteBySlug } from "@/lib/website-service";
import { SurpriseRenderer } from "@/components/surprise/SurpriseRenderer";

interface PageProps {
  params: { slug: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const website = await getWebsiteBySlug(params.slug);

  if (!website) {
    return {
      title: "LoveLink Surprise",
      description: "Someone special created a personalized LoveLink for you.",
    };
  }

  const tpl = TEMPLATES.find((t) => t.id === website.template);
  const title = `${website.names.sender} ♥ ${website.names.partner} — ${
    tpl?.name || "A Special Surprise"
  }`;
  const description = `Tap to open a personalized ${
    tpl?.name || "love story"
  } surprise made for ${website.names.partner}!`;
  const coverPhoto = website.photos[0] || tpl?.previewImage;

  const isDemo = params.slug.startsWith("demo-");

  return {
    title,
    description,
    robots: isDemo
      ? { index: true, follow: true }
      : { index: false, follow: false },
    openGraph: {
      title,
      description,
      type: "website",
      images: coverPhoto
        ? [
            {
              url: coverPhoto,
              width: 1200,
              height: 630,
              alt: `${website.names.sender} and ${website.names.partner}`,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: coverPhoto ? [coverPhoto] : [],
    },
  };
}

export default async function SurprisePage({ params }: PageProps) {
  const website = await getWebsiteBySlug(params.slug);

  const safeWebsite = website
    ? {
        ...website,
        password: website.password ? "__LOCKED__" : null,
        paymentId: "",
        orderId: "",
        ownerEmail: undefined,
      }
    : null;

  return <SurpriseRenderer slug={params.slug} initialWebsite={safeWebsite} />;
}
