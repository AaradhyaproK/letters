import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEMO_WEBSITES, TEMPLATES } from "@/lib/constants";
import { getWebsiteBySlug } from "@/lib/website-service";
import { templateShareImage } from "@/lib/template-list";
import { isWeddingTemplate, WEDDING_BASE_PRICE } from "@/lib/pricing";
import { SurpriseRenderer } from "@/components/surprise/SurpriseRenderer";

interface PageProps {
  params: { slug: string };
}

const DEMO_META: Record<string, { title: string; description: string }> = {
  "demo-proposal": {
    title: "Live Proposal Website Demo — Will You Marry Me | LoveLink",
    description:
      "Interactive live demo of LoveLink's Will You Marry Me proposal website with wax-sealed letter, 60-second voice note, photo spread, and runaway No button.",
  },
  "demo-birthday": {
    title: "Live Birthday Surprise Website Demo | LoveLink",
    description:
      "Interactive live demo of LoveLink's Birthday Surprise website with candlelit cake blowout, wish lanterns, personal voice note, and keepsake photo album.",
  },
  "demo-timeline": {
    title: "Live Love Story Timeline Website Demo | LoveLink",
    description:
      "Interactive live demo of LoveLink's Love Story Timeline website showcasing relationship milestones, photos, and personal voice recording.",
  },
  "demo-reasons": {
    title: "Live Reasons I Love You Website Demo | LoveLink",
    description:
      "Interactive live demo of LoveLink's Reasons I Love You Love Jar website with heartfelt notes, couple photos, and voice note.",
  },
  "demo-gallery": {
    title: "Live Digital Photo Album Gift Demo | LoveLink",
    description:
      "Interactive live demo of LoveLink's 3D Flip-Page Photo Album gift website with captions, voice note, and downloadable keepsake cards.",
  },
  "demo-wedding": {
    title: "Live Digital Indian Wedding Invitation Demo | LoveLink",
    description:
      "Interactive live demo of LoveLink's Royal Indian Wedding website featuring Shubh Vivah & Nikah schedule, Google Maps venue, WhatsApp RSVP, and QR invite card.",
  },
  "demo-kedarnath": {
    title: "Kedarnath Wedding Invitation • Live Demo | LoveLink",
    description:
      "Open the temple doors to a Himalayan sunrise, reveal the wedding date and explore a personalised Kedarnath wedding invitation with ceremony details, photos and RSVP.",
  },
  "demo-ram-mandir": {
    title: "Ram Mandir Wedding Invitation • Live Demo | LoveLink",
    description:
      "Open a lamp-lit Ayodhya wedding invitation. Personalise the names, date, venue and RSVP for your own wedding. From ₹199.",
  },
  "demo-gateway": {
    title: "Live Royal Gateway 3D Palace Wedding Invitation Demo | LoveLink",
    description:
      "Experience LoveLink's Royal Gateway wedding website with 3D opening peacock palace doors, sunset palace hero, 4-arch countdown, gold Save-the-Date scratch card, and festive scroll itinerary.",
  },
  "demo-quiz": {
    title: "Live Couple Quiz Demo — How Well Do You Know Me? | LoveLink",
    description:
      "Play the live demo of LoveLink's ₹9 Couple Quiz with fun couple questions, instant reactions, and a downloadable 9:16 Soulmate Score Card.",
  },
  "demo-scratch": {
    title: "Live Golden Scratch Card Love Coupons Demo | LoveLink",
    description:
      "Play the live demo of LoveLink's ₹9 Scratch-to-Reveal Golden Love Coupons with finger-scratch foil and 1-tap WhatsApp redeem.",
  },
  "demo-wheel": {
    title: "Live Spin the Date Wheel Demo for Couples | LoveLink",
    description:
      "Play the live demo of LoveLink's ₹9 Spin the Date Wheel with custom romantic dates, confetti, and a downloadable 9:16 Date Pass Ticket.",
  },
  "demo-likely": {
    title: "Live Who's More Likely To? Couple Game Demo | LoveLink",
    description:
      "Play the live demo of LoveLink's ₹9 Who's More Likely To couple challenge with funny relationship prompts and a 9:16 Vibe Score Card.",
  },
  "demo-wrapped": {
    title: "Live Our Couple Wrapped Story Demo | LoveLink",
    description:
      "Play the live demo of LoveLink's ₹9 Couple Wrapped 4-slide story with Days Together counter, inside jokes, and 9:16 Story Card.",
  },
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const isDemo = Boolean(DEMO_WEBSITES[params.slug]);

  if (isDemo) {
    const meta = DEMO_META[params.slug];
    const tpl = TEMPLATES.find((t) => t.demoSlug === params.slug);
    const canonicalUrl = `https://www.lovelink.in/s/${params.slug}`;
    const title = meta?.title || `${tpl?.name || "LoveLink"} Live Demo | LoveLink`;
    const description =
      meta?.description ||
      tpl?.description ||
      "Interactive live demo of a personalised LoveLink gift website.";
    const coverPhoto = templateShareImage(tpl);

    return {
      title: { absolute: title },
      description,
      alternates: { canonical: canonicalUrl },
      robots: { index: true, follow: true },
      openGraph: {
        title,
        description,
        url: canonicalUrl,
        type: "website",
        siteName: "LoveLink",
        locale: "en_IN",
        images: [{ url: coverPhoto, alt: title }],
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: [coverPhoto],
      },
    };
  }

  // All user-generated /s/<slug> pages MUST remain noindex, nofollow for search engines,
  // while still providing cute couple-name OpenGraph metadata for WhatsApp link previews.
  const website = await getWebsiteBySlug(params.slug);
  if (!website) {
    return {
      title: { absolute: "Private LoveLink Keepsake" },
      description: "A private personalised LoveLink keepsake.",
      robots: { index: false, follow: false },
    };
  }

  const sender = website.names.sender;
  const partner = website.names.partner;
  const isWedding = isWeddingTemplate(website.template);
  const isGame =
    website.template === "quiz" ||
    website.template === "scratch" ||
    website.template === "wheel" ||
    website.template === "likely" ||
    website.template === "wrapped";

  const title = isWedding
    ? `${sender} weds ${partner} — ${website.template === "ram-mandir" ? "Ram Mandir" : website.template === "kedarnath" ? "Kedarnath" : "Royal"} Wedding Invitation`
    : isGame
    ? `${sender} ♥ ${partner} — Couple Game Challenge`
    : `${sender} ♥ ${partner} — A Special Surprise For You`;

  const description = isWedding
    ? `You are warmly invited to celebrate the wedding of ${sender} & ${partner}. Tap to view schedule, map & RSVP.`
    : isGame
    ? `${sender} made a cute LoveLink couple game for ${partner}. Tap to play!`
    : `${sender} created a private LoveLink keepsake just for ${partner}. Tap to open!`;

  const ogImage =
    website.photos[0] ||
    `https://www.lovelink.in/api/og?sender=${encodeURIComponent(
      sender
    )}&partner=${encodeURIComponent(partner)}&template=${encodeURIComponent(
      website.template
    )}`;

  return {
    title: { absolute: title },
    description,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description,
      type: "website",
      siteName: "LoveLink",
      locale: "en_IN",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: `${sender} and ${partner}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function SurprisePage({ params }: PageProps) {
  const website = await getWebsiteBySlug(params.slug);

  if (!website) {
    notFound();
  }

  const safeWebsite = {
    ...website,
    password: website.password ? "__LOCKED__" : null,
    paymentId: "",
    orderId: "",
    ownerEmail: undefined,
  };

  const isDemoGateway = params.slug === "demo-gateway";
  const demoGatewaySchema = isDemoGateway
    ? {
        "@context": "https://schema.org",
        "@type": "Product",
        name: "Royal Gateway — 3D Palace Digital Wedding Invitation",
        description:
          "Interactive 3D Rajasthani palace doors digital wedding invitation with golden palace sunset reveal, 4-arch live countdown, Save-the-Date gold scratch card, Haldi/Mehendi/Sangeet/Shubh Vivah/Reception scrolls, Google Maps venue, and WhatsApp RSVP.",
        image:
          "https://www.lovelink.in/images/gateway/gateway-peacock-arch-desktop.webp",
        brand: { "@type": "Brand", name: "LoveLink" },
        offers: {
          "@type": "Offer",
          price: String(WEDDING_BASE_PRICE),
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          url: "https://www.lovelink.in/create/royal-gateway",
        },
      }
    : null;

  return (
    <>
      {demoGatewaySchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(demoGatewaySchema),
          }}
        />
      )}
      {isDemoGateway && (
        <section className="sr-only" aria-label="Royal Gateway Wedding Invitation Overview">
          <h1>Royal Gateway 3D Palace Digital Wedding Invitation Live Demo</h1>
          <p>
            Experience LoveLink&apos;s 3D Rajasthani palace digital wedding invitation. Tap to swing open the carved peacock palace doors onto a golden sunset palace, rotating indigo mandalas, 4-arch live wedding countdown, gold Save-the-Date scratch card, couple portrait, ceremony schedule for Haldi, Mehendi, Sangeet, Shubh Vivah, and Reception, Google Maps venue pin, couple gallery, voice note, and 1-tap WhatsApp RSVP.
          </p>
        </section>
      )}
      <SurpriseRenderer slug={params.slug} initialWebsite={safeWebsite} />
    </>
  );
}
