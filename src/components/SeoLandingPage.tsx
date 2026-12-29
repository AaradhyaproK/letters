import Link from "next/link";
import { BASE_PRICE, isWeddingTemplate, WEDDING_BASE_PRICE } from "@/lib/pricing";
import { ArrowRight, Check, Eye, Mic, QrCode, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { TEMPLATES } from "@/lib/constants";
import { SeoLandingConfig } from "@/lib/seo-pages";
import {
  DIGITAL_RETURN_POLICY,
  DIGITAL_SHIPPING_DETAILS,
} from "@/lib/schema-offers";

export function SeoLandingPage({ config }: { config: SeoLandingConfig }) {
  const primaryTpl =
    TEMPLATES.find((t) => t.id === config.primaryTemplate) || TEMPLATES[0];
  const secondaryTpl =
    TEMPLATES.find((t) => t.id === config.secondaryTemplate) || TEMPLATES[1];
  const canonicalUrl = `https://www.lovelink.in/${config.slug}`;
  const basePrice = isWeddingTemplate(primaryTpl.id) ? WEDDING_BASE_PRICE : BASE_PRICE;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: config.h1,
        description: config.description,
        image: `https://www.lovelink.in${primaryTpl.previewImage}`,
        brand: { "@type": "Brand", name: "LoveLink" },
        offers: [
          {
            "@type": "Offer",
            name: "Base LoveLink Keepsake",
            price: String(basePrice),
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: `https://www.lovelink.in/create/${primaryTpl.id}`,
            shippingDetails: DIGITAL_SHIPPING_DETAILS,
            hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
          },
          {
            "@type": "Offer",
            name: "LoveLink + Custom Link or Password Lock",
            price: String(basePrice + 10),
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: `https://www.lovelink.in/create/${primaryTpl.id}`,
            shippingDetails: DIGITAL_SHIPPING_DETAILS,
            hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
          },
          {
            "@type": "Offer",
            name: "LoveLink Complete Keepsake",
            price: String(basePrice + 20),
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: `https://www.lovelink.in/create/${primaryTpl.id}`,
            shippingDetails: DIGITAL_SHIPPING_DETAILS,
            hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: config.faqs.map((item) => ({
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
            { label: config.breadcrumbLabel, href: `/${config.slug}` },
          ]}
        />

        {/* Hero */}
        <section className="overflow-hidden rounded-3xl border border-[#E8DAD0] bg-white shadow-xl shadow-[#4E1818]/5">
          <div className="grid lg:grid-cols-12">
            <div className="p-7 sm:p-10 lg:col-span-7">
              <p className="text-xs font-bold uppercase tracking-widest text-[#7A1830]">
                {config.eyebrow}
              </p>
              <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-[#2A1118] sm:text-4xl lg:text-5xl">
                {config.h1}
              </h1>
              <p className="mt-4 text-sm leading-relaxed text-[#2A1118]/75 sm:text-base">
                {config.intro}
              </p>

              <ul className="mt-5 grid gap-2 text-sm text-[#2A1118]/85 sm:grid-cols-2">
                {config.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#7A1830]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href={`/create/${primaryTpl.id}`}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-gradient-romantic px-6 py-3 text-sm font-semibold text-[#FAF6F0] shadow-lg shadow-[#4E1818]/20 transition-transform hover:scale-[1.02]"
                >
                  Create Now (From ₹{basePrice})
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href={`/s/${primaryTpl.demoSlug}`}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#DFCFC3] bg-[#FAF6F0] px-6 py-3 text-sm font-semibold text-[#4E1818] hover:bg-[#F1E6DB]"
                >
                  <Eye className="h-4 w-4" />
                  Preview Live Demo
                </Link>
              </div>
            </div>

            <div className="flex h-full flex-col justify-center bg-[#F5EFE6] p-6 sm:p-8 lg:col-span-5">
              <div className="overflow-hidden rounded-2xl shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={primaryTpl.previewImage}
                  alt={`${config.breadcrumbLabel} — ${primaryTpl.name} template preview`}
                  width={900}
                  height={560}
                  fetchPriority="high"
                  className="aspect-[16/10] w-full object-cover"
                />
              </div>
              <p className="mt-3 text-center text-xs text-[#2A1118]/65">
                Featured template:{" "}
                <Link
                  href={`/templates/${primaryTpl.id}`}
                  className="font-semibold text-[#7A1830] underline"
                >
                  {primaryTpl.name}
                </Link>
              </p>
            </div>
          </div>
        </section>

        {/* Detailed Editorial Sections */}
        <section className="mt-10 space-y-6">
          {config.sections.map((section) => (
            <article
              key={section.heading}
              className="rounded-3xl border border-[#E8DAD0] bg-white p-7 shadow-sm sm:p-9"
            >
              <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
                {section.heading}
              </h2>
              <div className="mt-4 space-y-3 text-sm leading-relaxed text-[#2A1118]/80 sm:text-base">
                {section.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            </article>
          ))}
        </section>

        {/* Recommended Templates */}
        <section className="mt-10 rounded-3xl border border-[#E8DAD0] bg-white p-7 shadow-sm sm:p-9">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
                Recommended Templates
              </h2>
              <p className="mt-1 text-xs text-[#2A1118]/65">
                Preview a live demo or jump straight into the builder.
              </p>
            </div>
            <Link
              href="/templates"
              className="text-xs font-bold text-[#7A1830] hover:underline"
            >
              Compare all templates →
            </Link>
          </div>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {[primaryTpl, secondaryTpl].map((tpl) => (
              <div
                key={tpl.id}
                className="flex flex-col justify-between rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0]/60 p-5"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#4E1818]/10 px-2.5 py-0.5 text-[11px] font-bold text-[#5E1423]">
                    {tpl.badge}
                  </span>
                  <h3 className="mt-2 font-serif text-xl font-bold text-[#2A1118]">
                    {tpl.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#2A1118]/75">
                    {tpl.description}
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Link
                    href={`/templates/${tpl.id}`}
                    className="inline-flex min-h-[40px] items-center rounded-full border border-[#DFCFC3] bg-white px-4 py-2 text-xs font-bold text-[#4E1818] hover:bg-[#F1E6DB]"
                  >
                    Template Guide
                  </Link>
                  <Link
                    href={`/create/${tpl.id}`}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-full bg-gradient-romantic px-4 py-2 text-xs font-bold text-[#FAF6F0]"
                  >
                    Use This Template
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDE0D6] pt-5 text-xs text-[#2A1118]/65">
            <div className="flex flex-wrap gap-4">
              <span className="inline-flex items-center gap-1.5">
                <Mic className="h-3.5 w-3.5 text-[#7A1830]" /> 60s Voice Note
              </span>
              <span className="inline-flex items-center gap-1.5">
                <QrCode className="h-3.5 w-3.5 text-[#7A1830]" /> 3 PNG QR Cards
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#7A1830]" /> Private &amp; Deletable
              </span>
            </div>
            <Link href={canonicalUrl} className="underline">
              {canonicalUrl}
            </Link>
          </div>
        </section>

        {/* FAQs */}
        <section className="mt-10 rounded-3xl border border-[#E8DAD0] bg-white p-7 shadow-sm sm:p-9">
          <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
            Frequently Asked Questions
          </h2>
          <div className="mt-5 space-y-4">
            {config.faqs.map((item) => (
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
