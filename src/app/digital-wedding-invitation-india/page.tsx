import type { Metadata } from "next";
import { SEO_LANDING_PAGES } from "@/lib/seo-pages";
import { SeoLandingPage } from "@/components/SeoLandingPage";

const cfg = SEO_LANDING_PAGES["digital-wedding-invitation-india"];
const url = `https://www.lovelink.in/${cfg.slug}`;
const SHARE_IMAGE = "/images/wedding/wedding-invite.webp";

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
        url: SHARE_IMAGE,
        width: 1152,
        height: 864,
        alt: cfg.h1,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: cfg.title,
    description: cfg.description,
    images: [SHARE_IMAGE],
  },
};

export default function DigitalWeddingInvitationIndiaPage() {
  return <SeoLandingPage config={cfg} />;
}
