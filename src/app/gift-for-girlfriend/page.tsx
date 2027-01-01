import type { Metadata } from "next";
import { SEO_LANDING_PAGES } from "@/lib/seo-pages";
import { SeoLandingPage } from "@/components/SeoLandingPage";

const cfg = SEO_LANDING_PAGES["gift-for-girlfriend"];
const url = `https://www.lovelink.in/${cfg.slug}`;

export const metadata: Metadata = {
  title: { absolute: cfg.title },
  description: cfg.description,
  keywords: [
    "gift for girlfriend",
    "unique gift for girlfriend india",
    "personalised gift for girlfriend",
    "romantic gift for girlfriend under 100",
    "digital love letter website",
    "voice note gift for girlfriend",
    "long distance girlfriend gift",
    "qr code love gift",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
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
        url: "/images/valentine/valentine-hero-desktop.webp",
        width: 1344,
        height: 756,
        alt: cfg.h1,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: cfg.title,
    description: cfg.description,
    images: ["/images/valentine/valentine-hero-desktop.webp"],
  },
};

export default function GiftForGirlfriendPage() {
  return <SeoLandingPage config={cfg} />;
}
