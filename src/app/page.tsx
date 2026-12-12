import Link from "next/link";
import {
  ArrowRight,
  Check,
  Eye,
  Heart,
  Lock,
  Music,
  ShieldCheck,
  Sparkles,
  Star,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { HeroPhonePreview } from "@/components/landing/HeroPhonePreview";
import { FAQS, PRICING_PLANS, TEMPLATES, TESTIMONIALS } from "@/lib/constants";

export default function HomePage() {
  const featuredTemplates = TEMPLATES.slice(0, 3);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://lovelink.in";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        name: "LoveLink Personalized Love Story Website",
        description:
          "Create a personalized Valentine's Day, Birthday, Proposal, or Anniversary surprise website for your partner in 2 minutes with photos, romantic music, and animations.",
        brand: { "@type": "Brand", name: "LoveLink" },
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "INR",
          lowPrice: "49",
          highPrice: "69",
          offerCount: "3",
        },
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
      {
        "@type": "WebSite",
        name: "LoveLink",
        url: appUrl,
      },
    ],
  };

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-[#fff9fb]">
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
            className="pointer-events-none absolute -top-28 left-1/2 h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-rose-300/35 via-pink-300/30 to-purple-300/35 blur-3xl"
          />

          <div className="relative mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-12">
            <div className="text-center lg:col-span-7 lg:text-left">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/90 px-4 py-1.5 text-xs font-semibold text-rose-700 shadow-sm">
                <Sparkles className="h-3.5 w-3.5 text-rose-500" />
                Deeply Personal • Share Your Heart Uniquely
              </div>

              <h1 className="font-serif text-4xl font-bold leading-[1.12] tracking-tight text-rose-950 sm:text-6xl">
                Turn Your Feelings Into a{" "}
                <span className="text-gradient-romantic">
                  Gift She&apos;ll Never Forget
                </span>
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-rose-950/75 sm:text-lg lg:mx-0">
                Some emotions are too special for a quick text. Share your
                thoughts, favourite memories, and a heartfelt letter seamlessly
                in a one-of-a-kind digital keepsake made just for her.
              </p>

              <div className="mt-8 flex flex-col items-center justify-center gap-3.5 sm:flex-row lg:justify-start">
                <Link
                  href="/create"
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-romantic px-8 py-3.5 text-base font-semibold text-white shadow-xl shadow-rose-500/30 transition-transform hover:scale-[1.03] active:scale-[0.98] sm:w-auto"
                >
                  Craft Your Emotional Gift
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <Link
                  href="/templates"
                  className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-white px-7 py-3.5 text-base font-semibold text-rose-900 shadow-sm transition-colors hover:bg-rose-50 sm:w-auto"
                >
                  <Eye className="h-5 w-5 text-rose-500" />
                  View Live Demos
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-rose-950/65 sm:text-sm lg:justify-start">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4 text-rose-500" />
                  UPI, Card &amp; Netbanking
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Music className="h-4 w-4 text-purple-500" />
                  Romantic Music Included
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-4 w-4 text-pink-500" />
                  Optional Password Lock
                </span>
              </div>
            </div>

            <div className="lg:col-span-5">
              <HeroPhonePreview />
            </div>
          </div>

          {/* 3 Template Previews */}
          <div className="mx-auto mt-14 max-w-6xl">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-rose-500">
                  Handcrafted Experiences
                </p>
                <h2 className="mt-1 font-serif text-2xl font-bold text-rose-950 sm:text-3xl">
                  Popular Gift Templates
                </h2>
              </div>
              <Link
                href="/templates"
                className="inline-flex items-center gap-1 text-sm font-semibold text-rose-600 hover:text-rose-700"
              >
                See all 5 templates
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {featuredTemplates.map((tpl, idx) => (
                <article
                  key={tpl.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-rose-100 bg-white shadow-lg shadow-rose-500/5 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-500/15"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-rose-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={tpl.previewImage}
                      alt={`${tpl.name} template preview`}
                      width={900}
                      height={560}
                      fetchPriority={idx === 0 ? "high" : "auto"}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                    <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-rose-700 shadow-sm">
                      {tpl.badge}
                    </span>
                    <div className="absolute bottom-3 left-4 right-4 text-white">
                      <h3 className="font-serif text-xl font-bold">
                        {tpl.name}
                      </h3>
                      <p className="text-xs text-white/85">{tpl.tagline}</p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5">
                    <p className="text-sm leading-relaxed text-rose-950/75">
                      {tpl.description}
                    </p>

                    <div className="mt-5 flex items-center gap-3">
                      <Link
                        href={`/s/${tpl.demoSlug}`}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/60 px-4 py-2 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                      >
                        <Eye className="h-4 w-4" />
                        Live Demo
                      </Link>
                      <Link
                        href={`/create/${tpl.id}`}
                        className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-romantic px-4 py-2 text-sm font-semibold text-white shadow-md shadow-rose-500/20 transition-transform hover:scale-[1.02]"
                      >
                        Create This
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section
          id="pricing"
          className="border-y border-rose-100 bg-gradient-to-b from-white to-rose-50/50 px-4 py-16 sm:px-6 sm:py-24"
        >
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-rose-500">
                Simple One-Time Pricing
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-rose-950 sm:text-4xl">
                Cheaper Than a Bouquet, Made With Love
              </h2>
              <p className="mt-3 text-sm text-rose-950/70 sm:text-base">
                Some feelings deserve more than a text. Share your thoughts
                uniquely and seamlessly, starting at ₹49.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {PRICING_PLANS.map((plan) => (
                <div
                  key={plan.id}
                  className={`relative flex flex-col rounded-3xl p-6 sm:p-8 ${
                    plan.popular
                      ? "border-2 border-rose-500 bg-white shadow-2xl shadow-rose-500/15"
                      : "border border-rose-100 bg-white/90 shadow-lg shadow-rose-500/5"
                  }`}
                >
                  {plan.popular && (
                    <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-gradient-romantic px-4 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-md">
                      Most Popular
                    </span>
                  )}

                  <div>
                    <h3 className="font-serif text-2xl font-bold text-rose-950">
                      {plan.name}
                    </h3>
                    <p className="mt-1 text-sm text-rose-950/65">
                      {plan.tagline}
                    </p>

                    <div className="mt-5 flex items-baseline gap-2">
                      <span className="text-4xl font-extrabold text-rose-950">
                        ₹{plan.price}
                      </span>
                      <span className="text-sm text-rose-950/40 line-through">
                        ₹{plan.originalPrice}
                      </span>
                      <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                        50% OFF
                      </span>
                    </div>
                  </div>

                  <ul className="mt-6 flex-1 space-y-3 text-sm text-rose-950/80">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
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
                        ? "bg-gradient-romantic text-white shadow-lg shadow-rose-500/25"
                        : "border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100"
                    }`}
                  >
                    Choose {plan.name}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Occasions SEO Section */}
        <section className="px-4 py-12 sm:px-6">
          <div className="mx-auto max-w-6xl rounded-3xl border border-rose-100 bg-white/90 p-6 shadow-sm sm:p-10">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-rose-500">
                Made For Every Romantic Moment
              </p>
              <h2 className="mt-2 font-serif text-2xl font-bold text-rose-950 sm:text-3xl">
                The Most Thoughtful Digital Gift in India
              </h2>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  title: "Valentine's Day Gift",
                  desc: "Surprise your girlfriend or boyfriend with a personalized love letter, couple photos & music.",
                  href: "/create?template=proposal",
                },
                {
                  title: "Partner Birthday Surprise",
                  desc: "Send a midnight birthday wish website with interactive lanterns & Polaroid memories.",
                  href: "/create?template=birthday",
                },
                {
                  title: "Anniversary Love Story",
                  desc: "Relive your first meet, chats & favourite trips in an animated story timeline.",
                  href: "/create?template=timeline",
                },
                {
                  title: "Long-Distance & Proposals",
                  desc: "Share one WhatsApp link anywhere in the world — even with a playful runaway NO button.",
                  href: "/create?template=reasons",
                },
              ].map((occ) => (
                <Link
                  key={occ.title}
                  href={occ.href}
                  className="rounded-2xl border border-rose-100 bg-rose-50/40 p-5 transition-colors hover:border-rose-300 hover:bg-rose-50"
                >
                  <h3 className="font-serif text-lg font-bold text-rose-950">
                    {occ.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-rose-950/70">
                    {occ.desc}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-rose-500">
                Loved by 10,000+ Couples
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-rose-950 sm:text-4xl">
                Real Reactions Across India
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((t) => (
                <div
                  key={t.name}
                  className="rounded-3xl border border-rose-100 bg-white p-6 shadow-md shadow-rose-500/5"
                >
                  <div className="flex gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-rose-950/80">
                    &ldquo;{t.text}&rdquo;
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-rose-50 pt-4 text-xs">
                    <div>
                      <p className="font-bold text-rose-950">{t.name}</p>
                      <p className="text-rose-950/55">{t.city}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 font-medium text-rose-700">
                      <Heart className="h-3 w-3 fill-rose-500 text-rose-500" />
                      {t.template}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section
          id="faq"
          className="border-t border-rose-100 bg-rose-50/40 px-4 py-16 sm:px-6 sm:py-24"
        >
          <div className="mx-auto max-w-4xl">
            <div className="mb-10 text-center">
              <p className="text-xs font-bold uppercase tracking-widest text-rose-500">
                Got Questions?
              </p>
              <h2 className="mt-2 font-serif text-3xl font-bold text-rose-950 sm:text-4xl">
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
