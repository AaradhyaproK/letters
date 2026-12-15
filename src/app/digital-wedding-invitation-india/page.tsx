import type { Metadata } from "next";
import { SEO_LANDING_PAGES } from "@/lib/seo-pages";
import { SeoLandingPage } from "@/components/SeoLandingPage";

const cfg = SEO_LANDING_PAGES["digital-wedding-invitation-india"];
const url = `https://www.lovelink.in/${cfg.slug}`;

export const metadata: Metadata = {
  title: { absolute: cfg.title },
  description: cfg.description,
  alternates: { canonical: url },
  openGraph: {
    title: cfg.title,
    description: cfg.description,
    url,
    type: "website",
    siteName: "LoveLink",
    locale: "en_IN",
    images: [
      {
        url: "/images/wedding/royal-wedding-hero.webp",
        width: 1200,
        height: 750,
        alt: cfg.h1,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: cfg.title,
    description: cfg.description,
    images: ["/images/wedding/royal-wedding-hero.webp"],
  },
};

export default function DigitalWeddingInvitationIndiaPage() {
  return <SeoLandingPage config={cfg} />;
}
