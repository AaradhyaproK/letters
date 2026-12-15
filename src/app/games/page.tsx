import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarHeart,
  Eye,
  Heart,
  RotateCw,
  Sparkles,
  Ticket,
  Users,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import {
  DIGITAL_RETURN_POLICY,
  DIGITAL_SHIPPING_DETAILS,
} from "@/lib/schema-offers";

const TITLE =
  "Cute Online Couple Games for Boyfriend & Girlfriend (₹9) | LoveLink";
const DESCRIPTION =
  "Play and create interactive couple games online for just ₹9: How Well Do You Know Me Quiz, Golden Scratch Love Coupons, and Spin the Date Wheel with 9:16 shareable cards.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://www.lovelink.in/games" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://www.lovelink.in/games",
    type: "website",
    siteName: "LoveLink",
    locale: "en_IN",
    images: [{ url: "/images/og-cover.webp", width: 1200, height: 630, alt: TITLE }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/images/og-cover.webp"],
  },
};

const GAMES = [
  {
    id: "quiz",
    badge: "Most Viral • ₹9",
    title: "How Well Do You Know Me? Couple Quiz",
    desc: "Pick up to 20 readymade or custom questions about your relationship, add your 'How We Know Each Other' story, and unlock a downloadable 9:16 Soulmate Score Card.",
    demoHref: "/s/demo-quiz",
    createHref: "/quiz",
    cta: "Create Quiz for ₹9",
    icon: Heart,
  },
  {
    id: "scratch",
    badge: "Reels Favourite • ₹9",
    title: "Golden Scratch-to-Reveal Love Coupons",
    desc: "Hide up to 6 sweet promises under interactive champagne-gold foil. Your partner scratches them with their finger and redeems any coupon on WhatsApp in 1 tap.",
    demoHref: "/s/demo-scratch",
    createHref: "/games/scratch-coupons",
    cta: "Create Coupons for ₹9",
    icon: Ticket,
  },
  {
    id: "wheel",
    badge: "Date Night Hit • ₹9",
    title: "Spin the Royal Date Wheel",
    desc: "Customise up to 8 romantic date ideas or cute dares on a luxury burgundy-and-gold wheel. Spin together and download an official 9:16 Date Pass Ticket.",
    demoHref: "/s/demo-wheel",
    createHref: "/games/spin-wheel",
    cta: "Create Wheel for ₹9",
    icon: RotateCw,
  },
  {
    id: "likely",
    badge: "Couple Trend • ₹9",
    title: "Who's More Likely To? Challenge",
    desc: "Pre-pick answers to up to 12 funny relationship prompts and see if your partner agrees — complete with a 9:16 Couple Vibe Score Card.",
    demoHref: "/s/demo-likely",
    createHref: "/games/whos-more-likely",
    cta: "Create Challenge for ₹9",
    icon: Users,
  },
  {
    id: "wrapped",
    badge: "Story Wrapped • ₹9",
    title: "Our Couple Wrapped Story",
    desc: "A 4-slide tap-through Wrapped story with auto-calculated Days Together, inside jokes, top 3 memories, and a 9:16 Instagram Story summary card.",
    demoHref: "/s/demo-wrapped",
    createHref: "/games/couple-wrapped",
    cta: "Create Wrapped for ₹9",
    icon: CalendarHeart,
  },
];

const GAME_FAQS = [
  {
    q: "How much do LoveLink Couple Games cost?",
    a: "Every interactive couple game — the Couple Quiz, Golden Scratch Coupons, and Spin the Date Wheel — is a one-time ₹9 payment with no subscription.",
  },
  {
    q: "Can we play these games in a long-distance relationship?",
    a: "Yes! Just create your personalised game in 2 minutes, send the private link on WhatsApp, and watch your partner play or redeem passes from anywhere.",
  },
  {
    q: "Are our personal questions and couple games private?",
    a: "Yes. Every user-created /s/ game link is marked noindex, nofollow by default, and you can optionally add a +₹10 Secret Password Lock.",
  },
];

export default function CoupleGamesHubPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: "LoveLink Personalised Online Couple Games",
        description: DESCRIPTION,
        image: [
          "https://www.lovelink.in/images/couple-wrapped-art.webp",
          "https://www.lovelink.in/images/og-cover.webp",
        ],
        brand: { "@type": "Brand", name: "LoveLink" },
        offers: {
          "@type": "Offer",
          name: "Personalised Couple Game (Quiz, Scratch Coupons, Date Wheel, Who's More Likely To, or Couple Wrapped)",
          price: "9",
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          url: "https://www.lovelink.in/games",
          shippingDetails: DIGITAL_SHIPPING_DETAILS,
          hasMerchantReturnPolicy: DIGITAL_RETURN_POLICY,
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: GAME_FAQS.map((item) => ({
          "@type": "Question",
          name: item.q,
          acceptedAnswer: { "@type": "Answer", text: item.a },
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

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Couple Games (₹9)", href: "/games" },
          ]}
        />

        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/60 bg-white px-4 py-1.5 text-xs font-bold text-[#7A1830] shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
            Viral Couple Games • Just ₹9 Each
          </span>
          <h1 className="mt-4 font-serif text-3xl font-bold text-[#2A1118] sm:text-5xl">
            Cute Online{" "}
            <span className="italic text-gradient-romantic">Couple Games</span>{" "}
            Made Just for You Two
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#2A1118]/75 sm:text-base">
            Turn date nights, anniversaries, and long-distance calls into playful
            memories. Personalise any game in 60 seconds for just{" "}
            <strong>₹9 one-time</strong> and get shareable 9:16 cards for
            Instagram Stories &amp; WhatsApp.
          </p>
        </div>

        {/* 3 Standalone Game Cards */}
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {GAMES.map((game) => {
            const Icon = game.icon;
            return (
              <article
                key={game.id}
                className="flex flex-col justify-between rounded-3xl border border-[#D4AF37]/45 bg-gradient-to-b from-[#4E1818] to-[#2B0710] p-7 text-[#FAF6F0] shadow-xl"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-[#D4AF37]/50 bg-white/10 text-[#F3D18A]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-[#D4AF37]/50 bg-white/10 px-3 py-1 text-[11px] font-bold text-[#F3DCA4]">
                      {game.badge}
                    </span>
                  </div>

                  <h2 className="mt-5 font-serif text-2xl font-bold leading-snug text-white">
                    {game.title}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#FAF6F0]/80">
                    {game.desc}
                  </p>
                </div>

                <div className="mt-7 space-y-2.5">
                  <Link
                    href={game.createHref}
                    className="inline-flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#FCE9B8] via-[#F2CA7E] to-[#E4AF55] px-5 py-2.5 text-xs font-extrabold text-[#3A0E17] shadow-md transition-transform hover:scale-[1.02]"
                  >
                    {game.cta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href={game.demoHref}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-5 py-2 text-xs font-bold text-white hover:bg-white/20"
                  >
                    <Eye className="h-4 w-4" />
                    Play Live Demo
                  </Link>
                </div>
              </article>
            );
          })}
        </div>

        {/* SEO Copy & FAQs */}
        <section className="mt-12 rounded-3xl border border-[#E8DAD0] bg-white p-7 shadow-sm sm:p-9">
          <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
            Why Couples Love ₹9 Interactive Games on LoveLink
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#2A1118]/80 sm:text-base">
            Generic online couple quizzes show random questions made for
            strangers. LoveLink lets you personalise every question, every
            golden scratch-off promise, and every date-wheel slice with your own
            inside jokes and story — for just ₹9 one-time (no subscription).
            When your partner finishes playing, they can download a 9:16 card
            or claim their date pass directly on WhatsApp.
          </p>

          <div className="mt-8 space-y-4">
            {GAME_FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0]/55 p-5"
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
