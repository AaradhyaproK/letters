import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Play, Share2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { FaqAccordion } from "@/components/landing/FaqAccordion";
import { HeroPhonePreview } from "@/components/landing/HeroPhonePreview";
import { FAQS, TEMPLATES } from "@/lib/constants";
import {
  BASE_PRICE, WEDDING_BASE_PRICE, GAME_BASE_PRICE, CUSTOM_LINK_FEE,
  PASSWORD_LOCK_FEE, EXTRA_PHOTOS_PACK_FEE, EXTRA_PHOTOS_PACK_SIZE,
  FREE_PHOTOS_LIMIT, isWeddingTemplate,
} from "@/lib/pricing";
import { GATEWAY_SHARE_IMAGE, templateList } from "@/lib/template-list";

const title = "Wedding Invitations, Birthday Wishes & Proposals | LoveLink";
const description = `Create a digital wedding invitation from ₹${WEDDING_BASE_PRICE} or send birthday wishes and proposals from ₹${BASE_PRICE}. Add photos, preview free and share one link on WhatsApp.`;
const url = "https://www.lovelink.in/";
const shareImage = GATEWAY_SHARE_IMAGE;

export const metadata: Metadata = {
  title: { absolute: title },
  description,
  keywords: [
    "digital wedding invitation India",
    "3D wedding invitation website",
    "Royal Gateway wedding invite",
    "Kedarnath wedding invitation",
    "Ram Mandir wedding card",
    "personalised gift website India",
    "valentine day gift website",
    "birthday surprise website",
    "love story timeline website",
  ],
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: { canonical: url },
  openGraph: {
    title, description, url, type: "website", siteName: "LoveLink", locale: "en_IN",
    images: [{ url: shareImage, width: 1344, height: 756, alt: "Illustrated peacock doors of a Royal Gateway wedding invitation" }],
  },
  twitter: { card: "summary_large_image", title, description, images: [shareImage] },
};

const featured = [
  { id: "royal-gateway", image: shareImage, copy: "Open the palace doors, reveal the date and RSVP on WhatsApp." },
  { id: "birthday", image: "/images/birthday/aurora-cake-royal.webp", copy: "Blow out the candles and light five wish lanterns under the aurora." },
  { id: "proposal", image: "/images/valentine/valentine-hero-desktop.webp", copy: "Open crimson velvet doors to a candlelit proposal, photos and voice note." },
  { id: "kedarnath", copy: "Reveal your names over the mountains at sunrise." },
  { id: "ram-mandir", copy: "Welcome guests with glowing diyas and a family blessing." },
  { id: "wedding", copy: "Send a classic invitation with a ceremony schedule and venue map." },
  { id: "timeline", copy: "Tell your story one date at a time, from your first meeting to today." },
  { id: "reasons", copy: "Fill a jar with little notes for them to open one by one." },
  { id: "gallery", image: "/images/demo/couple-sunset.webp", copy: "Turn favourite memories into a photo album with pages they can flip." },
].map((entry) => {
  const template = TEMPLATES.find((t) => t.id === entry.id);
  if (!template) throw new Error("Missing homepage template " + entry.id);
  return { ...template, copy: entry.copy, image: entry.image || template.previewImage };
});

const games = [
  ["Couple quiz", "/quiz", "quiz"],
  ["Scratch coupons", "/games/scratch-coupons", "scratch"],
  ["Date wheel", "/games/spin-wheel", "wheel"],
  ["Who’s more likely?", "/games/whos-more-likely", "likely"],
  ["Couple Wrapped", "/games/couple-wrapped", "wrapped"],
];

const heading = "font-serif text-3xl font-semibold leading-tight tracking-tight text-[#361720] sm:text-[42px]";
const label = "mb-2 text-xs font-bold uppercase tracking-[0.16em] text-[#8a2340]";
const inlineLink = "inline-flex min-h-11 items-center gap-1 text-sm font-bold text-[#871932] hover:underline underline-offset-4";
const wrapper = "mx-auto max-w-6xl px-5 py-12 sm:px-6 sm:py-16";

export default function HomePage() {
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "CollectionPage", url, name: title, description, mainEntity: templateList(featured) },
      {
        "@type": "FAQPage",
        mainEntity: FAQS.map(({ q, a }) => ({
          "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#fffcf7] text-[#361720]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
      <Navbar />
      <main>
        <HeroPhonePreview />
        <section id="templates" className={wrapper + " scroll-mt-16"} aria-labelledby="designs">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className={label}>The collection</p>
              <h2 id="designs" className={heading}>Wedding invites, birthday wishes <br className="hidden sm:block" />&amp; proposals</h2>
            </div>
            <Link href="/templates" className={inlineLink + " sm:mr-12"}>Filter all templates <ArrowRight size={16} /></Link>
          </div>
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((tpl) => (
              <article key={tpl.id} className="flex flex-col">
                <Link href={"/s/" + tpl.demoSlug} prefetch={false} aria-label={"Try the " + tpl.name + " demo"}
                  className="group relative block aspect-[16/10] overflow-hidden rounded-2xl bg-[#f3e8da]">
                  <Image src={tpl.image} alt={tpl.name + " template"} fill
                    sizes="(max-width: 639px) 94vw, (max-width: 1023px) 46vw, 352px"
                    className="object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-105" />
                  <span className="absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-white/95 px-4 py-2.5 text-xs font-bold text-[#611627]">
                    <Play aria-hidden size={12} fill="currentColor" /> Live demo
                  </span>
                </Link>
                <div className="mt-4 flex items-baseline justify-between gap-3">
                  <h3 className="font-serif text-[22px] font-bold leading-tight">
                    <Link href={"/templates/" + tpl.id} className="hover:underline">{tpl.name}</Link>
                  </h3>
                  <span className="text-base font-bold text-[#8a2340]">₹{isWeddingTemplate(tpl.id) ? WEDDING_BASE_PRICE : BASE_PRICE}</span>
                </div>
                <p className="mb-1 mt-2 flex-1 text-sm leading-6 text-[#684e52]">{tpl.copy}</p>
                <div className="flex items-center justify-between gap-1">
                  <Link className={inlineLink} href={"/create/" + tpl.id} prefetch={false}
                    aria-label={"Personalise " + tpl.name}>Personalise this design <ArrowRight size={15} /></Link>
                  <a aria-label={"Share the " + tpl.name + " demo on WhatsApp"}
                    title="Share demo on WhatsApp" target="_blank" rel="noopener noreferrer"
                    className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[#67404b] hover:bg-[#f8eade]"
                    href={"https://wa.me/?text=" + encodeURIComponent(
                      "What do you think of this " + tpl.name + " design? " + url + "s/" + tpl.demoSlug +
                      "?utm_source=whatsapp&utm_medium=referral&utm_campaign=template_demo"
                    )}>
                    <Share2 size={18} aria-hidden />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-[#511629] text-[#fff6e7]" aria-labelledby="how">
          <div className={wrapper + " grid items-center gap-8 md:grid-cols-[2fr_3fr] md:gap-16"}>
            <Image src="/images/editorial/qr-cards-trio.webp" alt="Three printable LoveLink cards with QR codes"
              width={1024} height={1024} sizes="(max-width: 767px) 90vw, 415px" className="aspect-[5/4] w-full rounded-2xl object-cover" />
            <div>
              <h2 id="how" className="font-serif text-3xl font-semibold sm:text-4xl">From your phone to theirs</h2>
              <ol className="mt-6 space-y-5">
                {[
                  ["Try the demo", "Open a sample exactly as your guests or partner will see it."],
                  ["Make it yours", "Add names, a message and photos. Record a voice note or add wedding timings and directions."],
                  ["Share the link", "Check your preview, pay once and send the link on WhatsApp. You can also print a QR card to slip into a gift."],
                ].map(([name, text], i) => (
                  <li key={name} className="flex gap-5">
                    <span className="font-serif text-xl text-[#f5c29e]">0{i + 1}</span>
                    <div><h3 className="font-bold">{name}</h3><p className="mt-1 text-sm leading-6 text-[#f5dad7]">{text}</p></div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="pricing" className={wrapper + " scroll-mt-16"} aria-labelledby="prices">
          <p className={label}>Pricing</p>
          <h2 id="prices" className={heading}>One payment for each link</h2>
          <div className="mt-7 divide-y divide-[#e7d7cc] border-y border-[#e7d7cc]">
            {[
              ["Digital wedding invitations", WEDDING_BASE_PRICE, "/digital-wedding-invitation-india"],
              ["Birthday wishes", BASE_PRICE, "/templates/birthday"],
              ["Proposals", BASE_PRICE, "/templates/proposal"],
              ["Photo albums, timelines and love notes", BASE_PRICE, "/templates"],
              ["Couple games", GAME_BASE_PRICE, "/games"],
            ].map(([name, price, href]) => (
              <Link key={href} href={String(href)} className="flex items-center justify-between gap-3 py-5 text-sm font-bold hover:text-[#8a2340] sm:text-lg">
                {name}<span className="flex items-center gap-2 whitespace-nowrap text-[#8a2340]">From ₹{price} <ArrowUpRight size={16} /></span>
              </Link>
            ))}
          </div>
          <p className="mt-6 flex items-start gap-2 text-sm font-semibold">
            <Check className="shrink-0 text-[#871932]" size={20} /> Invitations and gifts include up to {FREE_PHOTOS_LIMIT} photos, a voice note and downloadable QR cards.
          </p>
          <p className="ml-7 mt-2 text-sm leading-6 text-[#684e52]">
            Optional extras cost ₹{CUSTOM_LINK_FEE} for a custom link, ₹{PASSWORD_LOCK_FEE} for a password or ₹{EXTRA_PHOTOS_PACK_FEE} per {EXTRA_PHOTOS_PACK_SIZE} extra photos.
            See the total before paying. <Link href="/manage" className="underline underline-offset-4">Manage an existing link</Link>
          </p>
        </section>

        <section className="bg-[#fbf1e8]" aria-labelledby="games">
          <div className={wrapper}>
            <h2 className={heading} id="games">Play a game together</h2>
            <div className="mt-6 flex flex-wrap justify-between gap-x-6 gap-y-4">
              {games.map(([name, path, demo]) => (
                <div key={path}>
                  <Link href={path} className="block py-2 text-sm font-bold hover:underline">{name}</Link>
                  <Link href={"/s/demo-" + demo} prefetch={false} className={inlineLink} aria-label={"Try " + name}>Try demo <ArrowRight size={15} /></Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="faq" className={wrapper + " scroll-mt-16"} aria-labelledby="questions">
          <h2 id="questions" className={heading + " mb-8 text-center"}>Before you send it</h2>
          <FaqAccordion />
          <div className="mt-8 text-center">
            <Link href="#templates" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#871932] px-6 text-sm font-bold text-white">
              Choose a template <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
