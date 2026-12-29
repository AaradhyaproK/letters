import type { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TemplatesCatalog } from "@/components/templates/TemplatesCatalog";
import { TEMPLATES } from "@/lib/constants";
import { templateList } from "@/lib/template-list";
import { BASE_PRICE, WEDDING_BASE_PRICE } from "@/lib/pricing";

const TITLE =
  `${TEMPLATES.length} Personalised Gift & Wedding Website Templates | LoveLink`;
const DESCRIPTION =
  `Compare wedding invitation templates from ₹${WEDDING_BASE_PRICE} and birthday, proposal and anniversary gifts from ₹${BASE_PRICE}. Try every demo before you choose.`;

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
    "@type": "CollectionPage",
    name: TITLE,
    description: DESCRIPTION,
    url: "https://www.lovelink.in/templates",
    mainEntity: templateList(TEMPLATES),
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
            Wedding invitations &amp; digital gifts
          </h1>
          <p className="mt-3 text-sm text-[#2A1118]/75 sm:text-base">
            Preview any design for free. Wedding invitations start at ₹{WEDDING_BASE_PRICE}.
            Birthday wishes, proposals and photo gifts start at ₹{BASE_PRICE}.
          </p>
        </div>

        <TemplatesCatalog />
      </main>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
