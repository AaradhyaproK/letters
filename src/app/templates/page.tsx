import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TemplatesCatalog } from "@/components/templates/TemplatesCatalog";
import { TEMPLATES } from "@/lib/constants";
import {
  DIGITAL_RETURN_POLICY,
  DIGITAL_SHIPPING_DETAILS,
} from "@/lib/schema-offers";

const TITLE =
  `${TEMPLATES.length} Personalised Gift & Wedding Website Templates | LoveLink`;
const DESCRIPTION =
  "Preview the Kedarnath and Royal Gateway wedding invitations, birthday surprises, proposals, photo albums and other personalised LoveLink templates. From ₹49.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://www.lovelink.in/templates" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://www.lovelink.in/templates",
    type: "website",
    siteName: "LoveLink",
    locale: "en_IN",
    images: [
      {
        url: "/images/og-cover.webp",
        width: 1200,
        height: 630,
        alt: "LoveLink Personalised Gift & Wedding Templates",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/images/og-cover.webp"],
  },
};

export default function TemplatesPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "LoveLink Personalised Gift & Wedding Templates",
    description: DESCRIPTION,
    image: "https://www.lovelink.in/images/og-cover.webp",
    brand: { "@type": "Brand", name: "LoveLink" },
    offers: [
      {
        "@type": "Offer",
        name: "Base LoveLink Template",
        price: "49",
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: "https://www.lovelink.in/create",
        shippingDetails: DIGITAL_SHIPPING_DETAILS,
        hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
      },
      {
        "@type": "Offer",
        name: "Template + Custom Link or Password Lock",
        price: "59",
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: "https://www.lovelink.in/create",
        shippingDetails: DIGITAL_SHIPPING_DETAILS,
        hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
      },
      {
        "@type": "Offer",
        name: "Template Complete (Custom Link + Password Lock)",
        price: "69",
        priceCurrency: "INR",
        availability: "https://schema.org/InStock",
        url: "https://www.lovelink.in/create",
        shippingDetails: DIGITAL_SHIPPING_DETAILS,
        hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
      },
    ],
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Templates", href: "/templates" },
          ]}
        />

        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#DFCFC3] bg-white px-4 py-1.5 text-xs font-semibold text-[#5E1423] shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-[#7A1830]" />
            {TEMPLATES.length} Interactive Gift &amp; Wedding Experiences
          </div>
          <h1 className="font-serif text-3xl font-bold text-[#2A1118] sm:text-5xl">
            Every{" "}
            <span className="inline-block px-1.5 -mx-1.5 pb-1 italic text-gradient-romantic">
              Heartfelt Story
            </span>{" "}
            Deserves Its Own Stage
          </h1>
          <p className="mt-3 text-sm text-[#2A1118]/75 sm:text-base">
            Give your raw thoughts, favourite photos, and 60-second voice note a
            quiet, unforgettable home. Preview any live demo before you create.
          </p>
        </div>

        <TemplatesCatalog />
      </main>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
