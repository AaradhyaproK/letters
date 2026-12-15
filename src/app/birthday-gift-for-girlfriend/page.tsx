import type { Metadata } from "next";
import { SEO_LANDING_PAGES } from "@/lib/seo-pages";
import { SeoLandingPage } from "@/components/SeoLandingPage";

const cfg = SEO_LANDING_PAGES["birthday-gift-for-girlfriend"];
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
    images: [{ url: "/images/og-cover.webp", width: 1200, height: 630, alt: cfg.h1 }],
  },
  twitter: {
    card: "summary_large_image",
    title: cfg.title,
    description: cfg.description,
    images: ["/images/og-cover.webp"],
  },
};

export default function BirthdayGiftForGirlfriendPage() {
  return <SeoLandingPage config={cfg} />;
}
