import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Check, Eye, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { Breadcrumbs } from "@/components/Breadcrumbs";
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

        <div className="mt-12 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {TEMPLATES.map((tpl, idx) => (
            <article
              key={tpl.id}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#E8DAD0] bg-white shadow-lg shadow-[#4E1818]/5 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-[#4E1818]/10"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5EFE6]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tpl.previewImage}
                  alt={`${tpl.name} personalised gift website preview`}
                  width={900}
                  height={560}
                  fetchPriority={idx === 0 ? "high" : "auto"}
                  loading={idx > 2 ? "lazy" : "eager"}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-[#FAF6F0]/95 px-3 py-1 text-xs font-bold text-[#5E1423] shadow-sm">
                  {tpl.badge}
                </span>
                <div className="absolute bottom-3 left-4 right-4 text-white">
                  <h2 className="font-serif text-2xl font-bold">{tpl.name}</h2>
                  <p className="text-xs text-white/85">{tpl.tagline}</p>
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <p className="text-sm leading-relaxed text-[#2A1118]/75">
                    {tpl.description}
                  </p>
                  <ul className="mt-4 space-y-2 text-xs font-medium text-[#2A1118]/80">
                    {tpl.features.map((f) => (
                      <li key={f} className="flex items-center gap-2">
                        <Check className="h-4 w-4 shrink-0 text-[#7A1830]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <Link
                      href={`/s/${tpl.demoSlug}`}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#DFCFC3] bg-[#FAF6F0] px-4 py-2.5 text-sm font-semibold text-[#4E1818] transition-colors hover:bg-[#F1E6DB]"
                    >
                      <Eye className="h-4 w-4" />
                      Live Demo
                    </Link>
                    <Link
                      href={`/create/${tpl.id}`}
                      className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-romantic px-4 py-2.5 text-sm font-semibold text-[#FAF6F0] shadow-md shadow-[#4E1818]/20 transition-transform hover:scale-[1.02]"
                    >
                      Create This
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <Link
                    href={`/templates/${tpl.id}`}
                    className="block text-center text-xs font-semibold text-[#7A1830] hover:underline"
                  >
                    Read {tpl.name} guide &amp; FAQs →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
