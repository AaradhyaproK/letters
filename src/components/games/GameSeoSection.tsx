import Link from "next/link";
import { GAME_SEO_CONFIGS } from "@/lib/game-seo";
import {
  DIGITAL_RETURN_POLICY,
  DIGITAL_SHIPPING_DETAILS,
} from "@/lib/schema-offers";

export function GameSeoSection({
  gameKey,
}: {
  gameKey: keyof typeof GAME_SEO_CONFIGS;
}) {
  const cfg = GAME_SEO_CONFIGS[gameKey];
  const fullUrl = `https://www.lovelink.in${cfg.canonicalPath}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: cfg.productName,
        description: cfg.description,
        image: "https://www.lovelink.in/images/og-cover.webp",
        brand: { "@type": "Brand", name: "LoveLink" },
        offers: {
          "@type": "Offer",
          price: "9",
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          url: fullUrl,
          shippingDetails: DIGITAL_SHIPPING_DETAILS,
          hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: cfg.faqs.map((item) => ({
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
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <section className="mx-auto mt-12 max-w-4xl space-y-8 rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-sm sm:p-9">
        <div>
          <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
            {cfg.howItWorksHeading}
          </h2>
          <div className="mt-3 space-y-3 text-sm leading-relaxed text-[#2A1118]/80 sm:text-base">
            {cfg.howItWorksBody.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>

        <div className="border-t border-[#EDE0D6] pt-6">
          <h2 className="font-serif text-xl font-bold text-[#2A1118]">
            Frequently Asked Questions
          </h2>
          <div className="mt-4 space-y-3">
            {cfg.faqs.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0]/55 p-4"
              >
                <h3 className="font-serif text-base font-bold text-[#4E1818]">
                  {item.q}
                </h3>
                <p className="mt-1 text-sm leading-relaxed text-[#2A1118]/75">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 border-t border-[#EDE0D6] pt-5">
          <span className="text-xs font-bold uppercase tracking-wider text-[#7A1830]">
            Explore More:
          </span>
          {cfg.relatedLinks.map((lnk) => (
            <Link
              key={lnk.href}
              href={lnk.href}
              className="rounded-full border border-[#DFCFC3] bg-[#FAF6F0] px-3.5 py-1.5 text-xs font-semibold text-[#4E1818] hover:bg-[#F1E6DB]"
            >
              {lnk.label}
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
