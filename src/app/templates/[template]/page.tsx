import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, Check, Eye, Mic, QrCode, ShieldCheck } from "lucide-react";
import { TEMPLATES } from "@/lib/constants";
import { BASE_PRICE, isWeddingTemplate, WEDDING_BASE_PRICE } from "@/lib/pricing";
import { templateShareImage } from "@/lib/template-list";
import { TEMPLATE_SEO_CONTENT } from "@/lib/template-seo";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import {
  DIGITAL_RETURN_POLICY,
  DIGITAL_SHIPPING_DETAILS,
} from "@/lib/schema-offers";

interface PageProps {
  params: { template: string };
}

export function generateStaticParams() {
  return TEMPLATES.map((t) => ({ template: t.id }));
}

export function generateMetadata({ params }: PageProps): Metadata {
  const tpl = TEMPLATES.find((t) => t.id === params.template);
  if (!tpl) return {};
  const seo =
    TEMPLATE_SEO_CONTENT[tpl.id as keyof typeof TEMPLATE_SEO_CONTENT];
  if (!seo) return {};
  const canonicalUrl = `https://www.lovelink.in/templates/${tpl.id}`;

  return {
    title: { absolute: seo.title },
    description: seo.description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: seo.title,
      description: seo.description,
      url: canonicalUrl,
      type: "website",
      siteName: "LoveLink",
      locale: "en_IN",
      images: [
        {
          url: templateShareImage(tpl),
          alt: `${tpl.name} — ${seo.h1}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [templateShareImage(tpl)],
    },
  };
}

export default function TemplateDetailPage({ params }: PageProps) {
  const tpl = TEMPLATES.find((t) => t.id === params.template);
  if (!tpl) notFound();

  const seo =
    TEMPLATE_SEO_CONTENT[tpl.id as keyof typeof TEMPLATE_SEO_CONTENT];
  if (!seo) notFound();
  const canonicalUrl = `https://www.lovelink.in/templates/${tpl.id}`;
  const basePrice = isWeddingTemplate(tpl.id) ? WEDDING_BASE_PRICE : BASE_PRICE;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: seo.h1,
        description: seo.description,
        image: `https://www.lovelink.in${tpl.previewImage}`,
        brand: { "@type": "Brand", name: "LoveLink" },
        offers: [
          {
            "@type": "Offer",
            name: `${tpl.name} — Base Keepsake`,
            price: String(basePrice),
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: `https://www.lovelink.in/create/${tpl.id}`,
            shippingDetails: DIGITAL_SHIPPING_DETAILS,
            hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
          },
          {
            "@type": "Offer",
            name: `${tpl.name} — With Custom Link or Password Lock`,
            price: String(basePrice + 10),
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: `https://www.lovelink.in/create/${tpl.id}`,
            shippingDetails: DIGITAL_SHIPPING_DETAILS,
            hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
          },
          {
            "@type": "Offer",
            name: `${tpl.name} — Complete (Custom Link + Password Lock)`,
            price: String(basePrice + 20),
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: `https://www.lovelink.in/create/${tpl.id}`,
            shippingDetails: DIGITAL_SHIPPING_DETAILS,
            hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: seo.faqs.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.a,
          },
        })),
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

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Templates", href: "/templates" },
            { label: tpl.name, href: `/templates/${tpl.id}` },
          ]}
        />

        {/* Hero Card */}
        <section className="overflow-hidden rounded-3xl border border-[#E8DAD0] bg-white shadow-xl shadow-[#4E1818]/5">
          <div className="grid lg:grid-cols-12">
            <div className="p-7 sm:p-10 lg:col-span-6">
              <span className="inline-flex items-center rounded-full bg-[#4E1818]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#5E1423]">
                {tpl.badge} • From ₹{basePrice}
              </span>
              <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-[#2A1118] sm:text-4xl">
                {seo.h1}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-[#2A1118]/75 sm:text-base">
                {tpl.description}
              </p>

              <ul className="mt-5 space-y-2 text-sm text-[#2A1118]/85">
                {tpl.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2">
                    <Check className="h-4 w-4 shrink-0 text-[#7A1830]" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href={`/create/${tpl.id}`}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-gradient-romantic px-6 py-3 text-sm font-semibold text-[#FAF6F0] shadow-lg shadow-[#4E1818]/20 transition-transform hover:scale-[1.02]"
                >
                  Use this template
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/s/${tpl.demoSlug}`}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#DFCFC3] bg-[#FAF6F0] px-6 py-3 text-sm font-semibold text-[#4E1818] hover:bg-[#F1E6DB]"
                >
                  <Eye className="h-4 w-4" />
                  Open Live Demo
                </Link>
              </div>
            </div>

            <div className="flex h-full flex-col justify-center bg-[#F5EFE6] p-6 sm:p-8 lg:col-span-6">
              <div className="overflow-hidden rounded-2xl shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tpl.previewImage}
                  alt={`${seo.h1} preview`}
                  width={900}
                  height={560}
                  fetchPriority="high"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Editorial Body Copy */}
        <section className="mt-12 grid gap-8 md:grid-cols-2">
          <div className="rounded-3xl border border-[#E8DAD0] bg-white p-7 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
              Who This Template Is For
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#2A1118]/80 sm:text-base">
              {seo.whoItIsFor}
            </p>
          </div>

          <div className="rounded-3xl border border-[#E8DAD0] bg-white p-7 shadow-sm">
            <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
              What Is Included (From ₹{basePrice})
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#2A1118]/80 sm:text-base">
              {seo.includedSummary}
            </p>
            <div className="mt-5 flex flex-wrap gap-3 text-xs font-semibold text-[#5E1423]">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6F0] px-3 py-1.5">
                <Mic className="h-3.5 w-3.5 text-[#7A1830]" /> 60s Voice Note
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6F0] px-3 py-1.5">
                <QrCode className="h-3.5 w-3.5 text-[#7A1830]" /> 3 PNG QR Cards
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6F0] px-3 py-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#7A1830]" /> Private &amp; Editable
              </span>
            </div>
          </div>
        </section>

        {/* Step-by-Step Experience */}
        <section className="mt-10 rounded-3xl border border-[#E8DAD0] bg-white p-7 shadow-sm sm:p-9">
          <h2 className="font-serif text-2xl font-bold text-[#2A1118] sm:text-3xl">
            {isWeddingTemplate(tpl.id) ? "What Your Guests Will See" : "What Your Partner Experiences Step by Step"}
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {seo.recipientSteps.map((step) => (
              <div
                key={step.title}
                className="rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0]/70 p-5"
              >
                <h3 className="font-serif text-lg font-bold text-[#4E1818]">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#2A1118]/75">
                  {step.detail}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#EDE0D6] pt-6">
            <p className="text-xs text-[#2A1118]/65">
              Canonical page:{" "}
              <Link href={`/templates/${tpl.id}`} className="underline">
                {canonicalUrl}
              </Link>
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/s/${tpl.demoSlug}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#DFCFC3] bg-[#FAF6F0] px-5 py-2 text-xs font-bold text-[#4E1818] hover:bg-[#F1E6DB]"
              >
                <Eye className="h-4 w-4" />
                Try Live Demo
              </Link>
              <Link
                href={`/create/${tpl.id}`}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-gradient-romantic px-5 py-2 text-xs font-bold text-[#FAF6F0] shadow-md"
              >
                Use this template
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Template FAQs (Initial SSR HTML) */}
        <section className="mt-10 rounded-3xl border border-[#E8DAD0] bg-white p-7 shadow-sm sm:p-9">
          <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
            Frequently Asked Questions
          </h2>
          <div className="mt-5 space-y-4">
            {seo.faqs.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0]/50 p-5"
              >
                <h3 className="font-serif text-base font-bold text-[#4E1818]">
                  {item.q}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#2A1118]/75">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
