import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEMO_WEBSITES, TEMPLATES } from "@/lib/constants";
import { getWebsiteBySlug } from "@/lib/website-service";
import { SurpriseRenderer } from "@/components/surprise/SurpriseRenderer";

interface PageProps {
  params: { slug: string };
}

const DEMO_META: Record<string, { title: string; description: string }> = {
  "demo-proposal": {
    title: "Live Proposal Website Demo — Will You Marry Me | LoveLink",
    description:
      "Interactive live demo of LoveLink's Will You Marry Me proposal website with wax-sealed letter, 60-second voice note, photo spread, and runaway No button.",
  },
  "demo-birthday": {
    title: "Live Birthday Surprise Website Demo | LoveLink",
    description:
      "Interactive live demo of LoveLink's Birthday Surprise website with candlelit cake blowout, wish lanterns, personal voice note, and keepsake photo album.",
  },
  "demo-timeline": {
    title: "Live Love Story Timeline Website Demo | LoveLink",
    description:
      "Interactive live demo of LoveLink's Love Story Timeline website showcasing relationship milestones, photos, and personal voice recording.",
  },
  "demo-reasons": {
    title: "Live Reasons I Love You Website Demo | LoveLink",
    description:
      "Interactive live demo of LoveLink's Reasons I Love You Love Jar website with heartfelt notes, couple photos, and voice note.",
  },
  "demo-gallery": {
    title: "Live Digital Photo Album Gift Demo | LoveLink",
    description:
      "Interactive live demo of LoveLink's 3D Flip-Page Photo Album gift website with captions, voice note, and downloadable keepsake cards.",
  },
  "demo-wedding": {
    title: "Live Digital Indian Wedding Invitation Demo | LoveLink",
    description:
      "Interactive live demo of LoveLink's Royal Indian Wedding website featuring Shubh Vivah & Nikah schedule, Google Maps venue, WhatsApp RSVP, and QR invite card.",
  },
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const isDemo = Boolean(DEMO_WEBSITES[params.slug]);

  if (isDemo) {
    const meta = DEMO_META[params.slug];
    const tpl = TEMPLATES.find((t) => t.demoSlug === params.slug);
    const canonicalUrl = `https://www.lovelink.in/s/${params.slug}`;
    const title = meta?.title || `${tpl?.name || "LoveLink"} Live Demo | LoveLink`;
    const description =
      meta?.description ||
      tpl?.description ||
      "Interactive live demo of a personalised LoveLink gift website.";
    const coverPhoto = tpl?.previewImage || "/images/og-cover.webp";

    return {
      title: { absolute: title },
      description,
      alternates: { canonical: canonicalUrl },
      robots: { index: true, follow: true },
      openGraph: {
        title,
        description,
        url: canonicalUrl,
        type: "website",
        siteName: "LoveLink",
        locale: "en_IN",
        images: [{ url: coverPhoto, width: 1200, height: 750, alt: title }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [coverPhoto],
      },
    };
  }

  // All user-generated /s/<slug> pages MUST be noindex, nofollow
  return {
    title: { absolute: "Private LoveLink Keepsake" },
    description: "A private personalised LoveLink keepsake.",
    robots: { index: false, follow: false },
  };
}

export default async function SurprisePage({ params }: PageProps) {
  const website = await getWebsiteBySlug(params.slug);

  if (!website) {
    notFound();
  }

  const safeWebsite = {
    ...website,
    password: website.password ? "__LOCKED__" : null,
    paymentId: "",
    orderId: "",
    ownerEmail: undefined,
  };

  return <SurpriseRenderer slug={params.slug} initialWebsite={safeWebsite} />;
}
