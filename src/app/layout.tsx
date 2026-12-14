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

export const metadata: Metadata = {
  title: {
    default: "LoveLink — Turn Your Words & Photos Into a Gift",
    template: "%s | LoveLink",
  },
  description:
    "Some feelings deserve more than a text. Turn your heartfelt words, favourite photos, and real voice note into a private gift website & QR card they'll keep forever.",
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
    "digital wedding invitation card india",
    "online shubh vivah invitation website",
    "wedding qr code invitation card",
    "indian wedding invite with rsvp and map",
    "lovelink",
  ],
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://lovelink.in"
  ),
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [{ url: "/favicon-love.gif", type: "image/gif" }],
    shortcut: "/favicon-love.gif",
    apple: "/images/logo.png",
  },
  openGraph: {
    title:
      "LoveLink — Say It Better Than Words Alone",
    description:
      "Turn your heartfelt letter, couple photos, and personal voice note into a private interactive keepsake — shared via private link or scannable QR card.",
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
    title: "LoveLink — Say It Better Than Words Alone",
    description:
      "Build a private, interactive keepsake with your heartfelt letter, favourite photos, and personal voice note for someone you love.",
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
        <AnimatedFavicon />
        {children}
      </body>
    </html>
  );
}
