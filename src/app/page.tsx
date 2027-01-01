import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Eye,
  Heart,
  Lock,
  MailOpen,
  Mic,
  QrCode,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { HeroPhonePreview } from "@/components/landing/HeroPhonePreview";
import { FAQS, PRICING_PLANS, TEMPLATES } from "@/lib/constants";
import {
  DIGITAL_RETURN_POLICY,
  DIGITAL_SHIPPING_DETAILS,
} from "@/lib/schema-offers";
import { WEDDING_BASE_PRICE, isWeddingTemplate } from "@/lib/pricing";

const HOME_TITLE =
  "LoveLink — 3D Royal Wedding Invitations & Personalised Gift Websites";
const HOME_DESCRIPTION =
  "Create a viral 3D Royal Gateway, Kedarnath or Ram Mandir wedding invitation (₹199), Northern Lights birthday surprise, or love-story timeline website with voice note & printable QR card (from ₹49).";

export const metadata: Metadata = {
  title: {
    absolute: HOME_TITLE,
  },
  description: HOME_DESCRIPTION,
  keywords: [
    "digital wedding invitation India",
    "3D wedding invitation website",
    "Royal Gateway wedding invite",
    "Kedarnath wedding invitation",
    "Ram Mandir wedding card",
    "personalised gift website India",
    "birthday surprise website",
    "love story timeline website",
    "couple QR keepsake card",
  ],
  alternates: {
    canonical: "https://www.lovelink.in",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    url: "https://www.lovelink.in",
    type: "website",
    siteName: "LoveLink",
    locale: "en_IN",
    images: [
      {
        url: "/images/og-cover.webp",
        width: 1200,
        height: 630,
        alt: "LoveLink Personalised Gift Website",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    images: ["/images/og-cover.webp"],
  },
};

export default function HomePage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: "LoveLink Personalised Love Gift Website",
        description: HOME_DESCRIPTION,
        category: "Personalised Digital Gifts & Wedding Invitations",
        image: "https://www.lovelink.in/images/og-cover.webp",
        brand: { "@type": "Brand", name: "LoveLink" },
        offers: [
          {
            "@type": "Offer",
            name: "Base LoveLink Keepsake",
            price: "49",
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: "https://www.lovelink.in/create",
            shippingDetails: DIGITAL_SHIPPING_DETAILS,
            hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
          },
          {
            "@type": "Offer",
            name: "LoveLink + Custom Link or Password Lock",
            price: "59",
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: "https://www.lovelink.in/create",
            shippingDetails: DIGITAL_SHIPPING_DETAILS,
            hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
          },
          {
            "@type": "Offer",
            name: "LoveLink Complete Keepsake (Custom Link + Password)",
            price: "69",
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: "https://www.lovelink.in/create",
            shippingDetails: DIGITAL_SHIPPING_DETAILS,
            hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
          },
          {
            "@type": "Offer",
            name: "Royal & Sacred 3D Wedding Invitation Website",
            price: String(WEDDING_BASE_PRICE),
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: "https://www.lovelink.in/create/royal-gateway",
            shippingDetails: DIGITAL_SHIPPING_DETAILS,
            hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
          },
        ],
      },
      {
        "@type": "ItemList",
        name: "LoveLink Interactive Wedding & Gift Templates",
        itemListElement: TEMPLATES.map((tpl, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: tpl.name,
          url: `https://www.lovelink.in/templates/${tpl.id}`,
        })),
      },
      {
        "@type": "WebPage",
        "@id": "https://www.lovelink.in/#webpage",
        url: "https://www.lovelink.in",
        name: HOME_TITLE,
        description: HOME_DESCRIPTION,
        inLanguage: "en-IN",
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: "https://www.lovelink.in/images/og-cover.webp",
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: "https://www.lovelink.in",
          },
        ],
      },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map((item) => ({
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
    <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[#FAF6F0]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative overflow-hidden px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-20">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-28 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-[#E9C8C3]/40 via-[#F3DDD5]/35 to-[#D8B4AC]/30 blur-3xl"
          />

          <div className="relative mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12">
            <div className="text-center lg:col-span-7 lg:text-left">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-[#7A1830]">
                Your Raw Thoughts. A Note Only You Could Write
              </p>

              <h1 className="font-serif text-4xl font-bold leading-[1.18] tracking-tight text-[#2A1118] sm:text-5xl lg:text-6xl">
                Personalised Love Gift Website with{" "}
                <span className="inline-block px-1.5 -mx-1.5 pb-1 italic text-gradient-romantic">
                  Voice Note &amp; QR Card
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#2A1118]/75 sm:text-lg lg:mx-0">
                Some feelings are too real for a quick text. LoveLink lets you
                weave a heartfelt letter, favourite photos, and your personal
                voice note into a private, interactive keepsake for someone you
                love — no design skills or coding required. Share it with a
                private link or a scannable QR card, and revisit the moment
                anytime.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row lg:justify-start">
                <Link
                  href="/create"
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-romantic px-8 py-3.5 text-base font-semibold text-[#FAF6F0] shadow-xl shadow-[#4E1818]/25 transition-transform hover:scale-[1.03] active:scale-[0.98] sm:w-auto"
                >
                  Craft Your Keepsake
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/templates"
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-[#DFCFC3] bg-white px-7 py-3.5 text-base font-semibold text-[#2A1118] shadow-sm transition-colors hover:bg-[#F5EFE6] sm:w-auto"
                >
                  <Eye className="h-5 w-5 text-[#7A1830]" />
                  Preview Live Demos
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-medium text-[#2A1118]/75 sm:text-sm lg:justify-start">
                <span className="inline-flex items-center gap-1.5">
                  <Mic className="h-4 w-4 text-[#7A1830]" />
                  Heartfelt Letter &amp; Personal Voice Note
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <QrCode className="h-4 w-4 text-[#7A1830]" />
                  Private Link &amp; Scannable QR Card
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-[#7A1830]" />
                  Revisit Anytime From Your Dashboard
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroPhonePreview />
            </div>
          </div>

          {/* Editorial Keepsake & Complimentary QR Card Showcase */}
          <div className="mx-auto mt-16 max-w-6xl overflow-hidden rounded-[2rem] border border-[#E6D7CC] bg-white shadow-xl shadow-[#4E1818]/5">
            <div className="grid items-center lg:grid-cols-12">
              <div className="p-7 sm:p-10 lg:col-span-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4E1818]/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#4E1818]">
                  Included Free With Every Order
                </span>
                <h2 className="mt-4 font-serif text-3xl font-bold leading-tight text-[#2A1118] sm:text-4xl">
                  Digital Website +{" "}
                  <span className="italic text-[#7A1830]">
                    Luxury QR Keepsake Card
                  </span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#2A1118]/75 sm:text-base">
                  The moment your LoveLink goes live, we generate a bespoke
                  high-resolution QR card featuring your partner&apos;s name,
                  your personal message, and a scannable QR code in 3 luxury
                  stationery finishes — ready to print, tuck into flowers, or
                  share on WhatsApp.
                </p>
                <div className="mt-6 grid grid-cols-2 gap-3 text-xs font-medium text-[#2A1118]/80 sm:text-sm">
                  <div className="rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0] p-3.5">
                    <p className="font-serif font-bold text-[#4E1818]">
                      3 Luxury Finishes
                    </p>
                    <p className="mt-0.5 text-xs text-[#2A1118]/65">
                      Burgundy Velvet, Cream Wax Seal &amp; Blush Linen
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0] p-3.5">
                    <p className="font-serif font-bold text-[#4E1818]">
                      Instant PNG Download
                    </p>
                    <p className="mt-0.5 text-xs text-[#2A1118]/65">
                      Custom headline, web note &amp; scannable QR
                    </p>
                  </div>
                </div>
                <div className="mt-7">
                  <Link
                    href="/create"
                    className="inline-flex items-center gap-2 rounded-full bg-[#4E1818] px-6 py-3 text-sm font-semibold text-[#FAF6F0] shadow-md transition-transform hover:scale-[1.02]"
                  >
                    Create Website &amp; Get Your QR Card
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="flex flex-col gap-4 bg-[#F5EFE6] p-5 sm:p-8 lg:col-span-6">
                <div className="w-full overflow-hidden rounded-2xl border border-[#E6D7CC] shadow-xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/editorial/hero-designer-flatlay.webp"
                    alt="Luxury Indian wedding stationery, smartphone doorway and brass diya keepsake"
                    width={900}
                    height={506}
                    fetchPriority="high"
                    className="aspect-video w-full object-cover"
                  />
                </div>
                <div className="w-full overflow-hidden rounded-2xl border border-[#E6D7CC] shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/editorial/keepsake-spread.webp"
                    alt="Personalised digital keepsake with photos and handwritten note"
                    width={600}
                    height={360}
                    loading="lazy"
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Template Previews */}
          <div className="mx-auto mt-16 max-w-6xl">
            {/* Designer Royal & Sacred Wedding Collection Showcase */}
            <div className="mb-12 overflow-hidden rounded-[2rem] border border-[#C9963B]/45 bg-gradient-to-br from-[#FFFDF7] via-[#FAF2E4] to-[#F3E1C0]/75 p-6 shadow-2xl shadow-[#4E1818]/10 sm:p-10">
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="lg:col-span-6">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9963B]/60 bg-[#7E281B] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#F7DDA1]">
                    <Sparkles className="h-3.5 w-3.5" />
                    4 Bespoke Indian Wedding Worlds • ₹{WEDDING_BASE_PRICE}
                  </span>
                  <h2 className="mt-3 font-serif text-3xl font-bold leading-tight text-[#2A1118] sm:text-4xl">
                    3D Royal &amp; Sacred Digital{" "}
                    <span className="italic text-[#7E281B]">
                      Wedding Invitations
                    </span>
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#2A1118]/80 sm:text-base">
                    Share a cinematic WhatsApp wedding website with 3D swinging
                    palace or temple doors, interactive Save-the-Date gold
                    scratch cards, Haldi-Mehendi-Sangeet ceremony scrolls,
                    Google Maps directions, and 1-tap WhatsApp RSVP.
                  </p>

                  <div className="mt-5 grid grid-cols-2 gap-2.5">
                    {[
                      {
                        label: "Royal Gateway Palace",
                        href: "/s/demo-gateway",
                      },
                      {
                        label: "Kedarnath Temple",
                        href: "/s/demo-kedarnath",
                      },
                      {
                        label: "Ayodhya Ram Mandir",
                        href: "/s/demo-ram-mandir",
                      },
                      {
                        label: "Classic Royal Invite",
                        href: "/s/demo-wedding",
                      },
                    ].map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex items-center justify-between rounded-xl border border-[#DFCFC3] bg-white/90 px-3.5 py-2.5 text-xs font-bold text-[#4E1818] shadow-xs transition hover:border-[#C9963B] hover:bg-[#FFF9EE]"
                      >
                        <span className="truncate">{item.label}</span>
                        <Eye className="h-3.5 w-3.5 shrink-0 text-[#7E281B]" />
                      </Link>
                    ))}
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      href="/create/royal-gateway"
                      className="inline-flex items-center gap-2 rounded-full bg-gradient-romantic px-6 py-3 text-sm font-semibold text-[#FAF6F0] shadow-md transition-transform hover:scale-[1.02]"
                    >
                      Create Wedding Invite
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                    <Link
                      href="/templates#category-wedding"
                      className="inline-flex items-center gap-2 rounded-full border border-[#C9963B] bg-white px-5 py-3 text-sm font-semibold text-[#7E281B] shadow-sm transition hover:bg-[#FAF0DE]"
                    >
                      View All 4 Designs
                    </Link>
                  </div>
                </div>

                <div className="lg:col-span-6">
                  <Link
                    href="/s/demo-gateway"
                    className="group relative block overflow-hidden rounded-3xl border-2 border-[#C9963B]/70 shadow-2xl"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/editorial/wedding-collection-banner.webp"
                      alt="Royal Gateway Palace, Kedarnath, and Ayodhya Ram Mandir 3D Indian digital wedding invitations"
                      width={960}
                      height={540}
                      className="aspect-video w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </Link>
                </div>
              </div>
            </div>

            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#7A1830]">
                  Choose 1 Design Per Purchase
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-[#2A1118] sm:text-3xl">
                  All {TEMPLATES.length} Interactive Wedding &amp; Gift Templates
                </h2>
              </div>
              <Link
                href="/templates"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#7A1830] hover:text-[#4E1818]"
              >
                Compare templates
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {TEMPLATES.map((tpl, idx) => (
                <article
                  key={tpl.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-[#E8DAD0] bg-white shadow-lg shadow-[#4E1818]/5 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-[#4E1818]/10"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5EFE6]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={tpl.previewImage}
                      alt={`${tpl.name} template preview`}
                      width={900}
                      height={560}
                      loading={idx === 0 ? "eager" : "lazy"}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-[#FAF6F0]/95 px-3 py-1 text-xs font-bold text-[#5E1423] shadow-sm">
                      {tpl.badge}
                    </span>
                    <span className="absolute right-4 top-4 rounded-full bg-[#2A1118]/85 px-2.5 py-1 text-xs font-bold text-[#F7DDA1] shadow-sm backdrop-blur-sm">
                      ₹{isWeddingTemplate(tpl.id) ? WEDDING_BASE_PRICE : 49}
                    </span>
                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <h3 className="font-serif text-xl font-bold">
                        {tpl.name}
                      </h3>
                      <p className="text-xs text-white/85">{tpl.tagline}</p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <p className="text-sm leading-relaxed text-[#2A1118]/75">
                      {tpl.description}
                    </p>

                    <div className="mt-5 space-y-2.5">
                      <div className="flex items-center gap-2.5">
                        <Link
                          href={`/s/${tpl.demoSlug}`}
                          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#DFCFC3] bg-[#FAF6F0] px-4 py-2 text-xs font-semibold text-[#4E1818] transition-colors hover:bg-[#F1E6DB] sm:text-sm"
                        >
                          <Eye className="h-4 w-4" />
                          Live Demo
                        </Link>
                        <Link
                          href={`/create/${tpl.id}`}
                          className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-romantic px-4 py-2 text-xs font-semibold text-[#FAF6F0] shadow-md shadow-[#4E1818]/20 transition-transform hover:scale-[1.02] sm:text-sm"
                        >
                          Use This Design
                        </Link>
                      </div>
                      <Link
                        href={`/templates/${tpl.id}`}
                        className="block text-center text-xs font-semibold text-[#7A1830] hover:underline"
                      >
                        View {tpl.name} details →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {/* Dedicated Viral Couple Games Section (Separate from the 6 ₹49 templates) */}
            <div className="mt-14 rounded-[2rem] border border-[#D4AF37]/45 bg-gradient-to-br from-[#4E1818] via-[#6B1328] to-[#2F0812] p-7 text-[#FAF6F0] shadow-2xl sm:p-10">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/60 bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#F6E3B4]">
                    <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                    Cute Couple Games • Just ₹9 Each
                  </span>
                  <h2 className="mt-3 font-serif text-2xl font-bold sm:text-3xl">
                    Play, Laugh &amp; Share Together
                  </h2>
                  <p className="mt-1.5 max-w-2xl text-sm text-[#FAF6F0]/80">
                    Quick, interactive couple games built for Instagram Stories,
                    date nights &amp; long-distance surprises — only ₹9 one-time.
                  </p>
                </div>
                <Link
                  href="/games"
                  className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-[#F3DCA4] hover:underline"
                >
                  Explore all games
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {[
                  {
                    badge: "Max 20 Qs • ₹9",
                    title: "How Well Do You Know Me?",
                    desc: "Readymade + custom couple questions with a downloadable 9:16 Soulmate Score Card.",
                    demo: "/s/demo-quiz",
                    create: "/quiz",
                  },
                  {
                    badge: "Finger Scratch • ₹9",
                    title: "Golden Scratch Love Coupons",
                    desc: "Hide 4–6 cute promises under gold foil with 1-tap WhatsApp redeem.",
                    demo: "/s/demo-scratch",
                    create: "/games/scratch-coupons",
                  },
                  {
                    badge: "Date Night • ₹9",
                    title: "Spin the Date Wheel",
                    desc: "Customisable romantic date & dare wheel with a 9:16 Date Pass Ticket.",
                    demo: "/s/demo-wheel",
                    create: "/games/spin-wheel",
                  },
                  {
                    badge: "Couple Trend • ₹9",
                    title: "Who's More Likely To?",
                    desc: "Test if you both agree on funny relationship habits & share your match %.",
                    demo: "/s/demo-likely",
                    create: "/games/whos-more-likely",
                  },
                  {
                    badge: "Story Card • ₹9",
                    title: "Our Couple Wrapped",
                    desc: "Spotify-Wrapped style 4-slide story with Days Together & 9:16 summary.",
                    demo: "/s/demo-wrapped",
                    create: "/games/couple-wrapped",
                  },
                ].map((g) => (
                  <div
                    key={g.title}
                    className="flex flex-col justify-between rounded-2xl border border-[#D4AF37]/30 bg-white/[0.06] p-5 backdrop-blur-sm"
                  >
                    <div>
                      <span className="inline-block rounded-full border border-[#D4AF37]/40 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F3DCA4]">
                        {g.badge}
                      </span>
                      <h3 className="mt-2.5 font-serif text-lg font-bold text-white">
                        {g.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#FAF6F0]/75">
                        {g.desc}
                      </p>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Link
                        href={g.demo}
                        className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Demo
                      </Link>
                      <Link
                        href={g.create}
                        className="inline-flex min-h-[38px] flex-1 items-center justify-center rounded-full bg-gradient-to-r from-[#FCE9B8] to-[#E4AF55] px-3 py-1.5 text-xs font-extrabold text-[#3A0E17]"
                      >
                        Make ₹9 →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section
          id="pricing"
          className="border-y border-[#E8DAD0] bg-gradient-to-b from-white to-[#F5EFE6]/60 px-4 py-16 sm:px-6 sm:py-24"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-[#7A1830]">
                Transparent One-Time Pricing
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#2A1118] sm:text-4xl">
                Pay Once. No Subscriptions.
              </h2>
              <p className="mt-3 text-sm text-[#2A1118]/70 sm:text-base">
                Every purchase creates one custom keepsake website, including
                your 60s voice note and downloadable QR keepsake cards.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {PRICING_PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className={`relative flex flex-col rounded-3xl p-6 sm:p-8 ${
                    plan.popular
                      ? "border-2 border-[#7A1830] bg-white shadow-2xl shadow-[#4E1818]/10"
                      : "border border-[#E8DAD0] bg-white/95 shadow-lg shadow-[#4E1818]/5"
                  }`}
                >
                  {plan.popular && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-romantic px-4 py-1 text-xs font-bold uppercase tracking-wider text-[#FAF6F0] shadow-md">
                      Most Popular
                    </span>
                  )}

                  <div>
                    <h3 className="font-serif text-2xl font-bold text-[#2A1118]">
                      {plan.name}
                    </h3>
                    <p className="mt-1 text-sm text-[#2A1118]/65">
                      {plan.tagline}
                    </p>

                    <div className="mt-5 flex items-baseline gap-2">
                      <span className="text-4xl font-extrabold text-[#2A1118]">
                        ₹{plan.price}
                      </span>
                      <span className="rounded-full bg-[#4E1818]/10 px-2.5 py-0.5 text-xs font-semibold text-[#4E1818]">
                        One-time payment
                      </span>
                    </div>
                  </div>

                  <ul className="mt-6 flex-1 space-y-3 text-sm text-[#2A1118]/80">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#4E1818]/10 text-[#7A1830]">
                          <Check className="h-3.5 w-3.5" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={`/create?plan=${plan.id}`}
                    className={`mt-8 inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98] ${
                      plan.popular
                        ? "bg-gradient-romantic text-[#FAF6F0] shadow-lg shadow-[#4E1818]/20"
                        : "border border-[#DFCFC3] bg-[#FAF6F0] text-[#4E1818] hover:bg-[#F1E6DB]"
                    }`}
                  >
                    Choose {plan.name}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>

            <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-[#2A1118]/70">
              LoveLink is a 100% digital gift — QR keepsake cards are
              downloaded as high-resolution PNGs for sharing or local printing.
            </p>
          </div>
        </section>

        {/* Occasions & Gift Guide SEO Section */}
        <section className="px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-6xl rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-sm sm:p-10">
            <div className="mx-auto max-w-3xl text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-[#7A1830]">
                Unique Romantic Gift Ideas • India
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-[#2A1118] sm:text-3xl">
                The Best Personalized Gift for Girlfriend, Wife &amp;
                Valentine&apos;s Day
              </h2>
              <p className="mt-3 text-xs leading-relaxed text-[#2A1118]/75 sm:text-sm">
                Skip ordinary flowers and predictable chocolates. Whether you
                are searching for a{" "}
                <strong>unique gift for your girlfriend</strong>, a{" "}
                <strong>heartfelt gift for your wife</strong>, or a deeply
                personal <strong>Valentine&apos;s Day surprise</strong>,
                LoveLink turns your photos, voice note, and unspoken thoughts
                into a private keepsake they can open whenever they miss you.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  title: "Unique Gift for Girlfriend",
                  desc: "Create a romantic digital love letter with your 60s voice note, Polaroid memories & a luxury QR card for her.",
                  href: "/gift-for-girlfriend",
                },
                {
                  title: "Heartfelt Gift for Wife",
                  desc: "Celebrate your anniversary or birthday with a flip-page photo album, wax-sealed letter & story milestones.",
                  href: "/gift-for-wife",
                },
                {
                  title: "Valentine's Day Gift & Proposal",
                  desc: "Ask 'Will You Marry Me?' or 'Be My Valentine?' with an open-book photo spread & playful runaway NO button.",
                  href: "/valentines-day-gift",
                },
                {
                  title: "Birthday Surprise for Partner",
                  desc: "Send a midnight birthday wish website with candlelit cake blowout, interactive wish lanterns & downloadable card.",
                  href: "/birthday-gift-for-girlfriend",
                },
                {
                  title: "Royal Indian Wedding Invitation",
                  desc: "Royal wedding card, ceremony schedule, Google Maps directions, WhatsApp RSVP & printable QR card.",
                  href: "/digital-wedding-invitation-india",
                },
                {
                  title: "Anniversary & Long-Distance Story",
                  desc: "Relive your first meet, first chat, and favourite trips together in a private password-locked chapter timeline.",
                  href: "/anniversary-gift-for-wife",
                },
              ].map((occ) => (
                <Link
                  key={occ.title}
                  href={occ.href}
                  className="rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0]/70 p-5 transition-colors hover:border-[#7A1830]/40 hover:bg-[#F5EFE6]"
                >
                  <h3 className="font-serif text-lg font-bold text-[#2A1118]">
                    {occ.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#2A1118]/70">
                    {occ.desc}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Complete Features Showcase */}
        <section className="px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-[#7A1830]">
                Everything Included In One Link
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#2A1118] sm:text-4xl">
                Every Detail Made to Feel Personal
              </h2>
              <p className="mt-3 text-sm text-[#2A1118]/70 sm:text-base">
                More than a webpage — a complete romantic experience with your
                voice, photos, letter, and printable keepsake cards.
              </p>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[
                {
                  icon: Mic,
                  badge: "Included Free",
                  title: "60s Personal Voice Note",
                  text: "Record your own voice in real time, listen back before saving, and let your partner hear you on an animated waveform player.",
                },
                {
                  icon: MailOpen,
                  badge: "First Impression",
                  title: "Wax-Sealed Letter Reveal",
                  text: "Opens on deep burgundy velvet with a wax-sealed cotton-paper letter that your partner taps to unfold before entering.",
                },
                {
                  icon: BookOpen,
                  badge: "Fast WebP",
                  title: "Flip-Page Photo Album",
                  text: "Showcase your memories in a 3D page-turning album, fairy-light Polaroids, or slideshow — plus download the full album as a PNG card.",
                },
                {
                  icon: QrCode,
                  badge: "3 Luxury Finishes",
                  title: "Downloadable QR Cards",
                  text: "Instantly generate Burgundy Velvet, Cream Wax Seal, and Blush Linen QR keepsake cards with your names and custom note.",
                },
                {
                  icon: Sparkles,
                  badge: "Interactive",
                  title: "Playful Moments & Wishes",
                  text: "Blow out candlelit birthday wishes, light lanterns, tap through love-story chapters, or watch the proposal button dodge a 'No'.",
                },
                {
                  icon: Lock,
                  badge: "Full Control",
                  title: "Custom Link & Privacy",
                  text: "Pick a personalized /s/your-name URL, add a secret password lock, and edit or permanently delete your site anytime at /manage.",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-md shadow-[#4E1818]/5 transition-transform hover:-translate-y-0.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FAF6F0] text-[#7A1830]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FAF6F0] px-3 py-1 text-[11px] font-semibold text-[#5E1423]">
                        <Heart className="h-3 w-3 fill-[#7A1830] text-[#7A1830]" />
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-xl font-bold text-[#2A1118]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#2A1118]/75">
                      {item.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="border-t border-[#E8DAD0] bg-[#F5EFE6]/60 px-4 py-16 sm:px-6 sm:py-24"
        >
          <div className="mx-auto max-w-4xl">
            <div className="mb-10 text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-[#7A1830]">
                Got Questions?
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-[#2A1118] sm:text-4xl">
                Frequently Asked Questions
              </h2>
            </div>
            <FaqAccordion />
          </div>
        </section>
      </main>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
