import type { Metadata } from "next";
import {
  Dancing_Script,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";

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

export const metadata: Metadata = {
  title: {
    default:
      "Personalised Digital Gift for Your Partner (₹49) | LoveLink India",
    template: "%s | LoveLink",
  },
  description:
    "Turn your couple photos, a 60s voice note, and a heartfelt letter into a private gift website for your partner in 2 minutes. Instant WhatsApp link + printable QR card from ₹49.",
  keywords: [
    "gift for girlfriend",
    "gift for wife",
    "unique gift for girlfriend",
    "unique gift for wife",
    "valentine gift for girlfriend",
    "valentine gift for boyfriend",
    "valentine day gift ideas",
    "romantic gift for wife",
    "birthday gift for girlfriend",
    "birthday gift for wife",
    "anniversary gift for wife",
    "personalized love story website",
    "voice note romantic gift website",
    "qr code love letter keepsake card",
    "romantic digital gift india",
    "unique gift under 100",
    "will you marry me proposal website",
    "lovelink",
  ],
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://lovelink.in"
  ),
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon-love.gif", type: "image/gif" },
      { url: "/images/logo.png", type: "image/png" },
    ],
    apple: "/images/logo.png",
  },
  openGraph: {
    title:
      "LoveLink — Gift a Personalized Love Story, Valentine & Birthday Website",
    description:
      "Turn your couple photos and love letter into a heartfelt surprise website. Instant WhatsApp link starting at ₹49.",
    type: "website",
    siteName: "LoveLink",
    locale: "en_IN",
    images: [
      {
        url: "/images/dreamy-sunset-love-story.png",
        width: 1200,
        height: 630,
        alt: "LoveLink Personalized Romantic Gift Website",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "LoveLink — Personalized Romantic Gift Websites Starting at ₹49",
    description:
      "Best Valentine's Day, Birthday & Anniversary surprise website for your partner in India.",
    images: ["/images/dreamy-sunset-love-story.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakarta.variable} ${playfair.variable} ${dancingScript.variable}`}
    >
      <body className="min-h-screen bg-[#FAF6F0] text-[#2A1118] antialiased selection:bg-[#E8D0C9] selection:text-[#4E1818]">
        {children}
      </body>
    </html>
  );
}
