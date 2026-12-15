import type { Metadata } from "next";
import {
  Dancing_Script,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { AnimatedFavicon } from "@/components/AnimatedFavicon";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});

const dancingScript = Dancing_Script({
  subsets: ["latin"],
  variable: "--font-script",
  display: "swap",
});

const SITE_URL = "https://www.lovelink.in";
const DEFAULT_TITLE =
  "Personalised Gift Website for Girlfriend & Wife | LoveLink";
const DEFAULT_DESCRIPTION =
  "Make a private love-letter website with your photos and 60-second voice note, plus a printable QR card. Starts at ₹49, no subscription.";

export const metadata: Metadata = {
  title: {
    default: DEFAULT_TITLE,
    template: "%s | LoveLink",
  },
  description: DEFAULT_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: SITE_URL,
  },
  icons: {
    icon: [{ url: "/favicon-love.gif", type: "image/gif" }],
    shortcut: "/favicon-love.gif",
    apple: "/images/logo.png",
  },
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: SITE_URL,
    type: "website",
    siteName: "LoveLink",
    locale: "en_IN",
    images: [
      {
        url: "/images/og-cover.webp",
        width: 1200,
        height: 630,
        alt: "LoveLink Personalised Love Gift Website with Voice Note and QR Card",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: ["/images/og-cover.webp"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // TO CONFIRM: add official LoveLink social profile URLs to Organization.sameAs once live
  const sitewideJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "LoveLink",
        url: SITE_URL,
        logo: `${SITE_URL}/images/logo.png`,
      },
      {
        "@type": "WebSite",
        name: "LoveLink",
        url: SITE_URL,
      },
    ],
  };

  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${playfair.variable} ${dancingScript.variable}`}
    >
      <head>
        <link
          rel="preload"
          as="image"
          href="/images/editorial/keepsake-spread.webp"
          type="image/webp"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(sitewideJsonLd) }}
        />
      </head>
      <body className="min-h-screen bg-[#FAF6F0] text-[#2A1118] antialiased selection:bg-[#E8D0C9] selection:text-[#4E1818]">
        <AnimatedFavicon />
        {children}
      </body>
    </html>
  );
}
