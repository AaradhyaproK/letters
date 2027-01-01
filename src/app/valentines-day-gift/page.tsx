import type { Metadata } from "next";
import { SEO_LANDING_PAGES } from "@/lib/seo-pages";
import { SeoLandingPage } from "@/components/SeoLandingPage";

const cfg = SEO_LANDING_PAGES["valentines-day-gift"];
const url = `https://www.lovelink.in/${cfg.slug}`;

export const metadata: Metadata = {
  title: { absolute: cfg.title },
  description: cfg.description,
  keywords: [
    "valentine day gift",
    "valentines day gift for girlfriend",
    "personalised valentine website",
    "valentine proposal link",
    "romantic digital gift india",
    "valentine gift under 50",
    "love letter website with voice note",
    "qr code valentine gift",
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

export default function ValentinesDayGiftPage() {
  return <SeoLandingPage config={cfg} />;
}
