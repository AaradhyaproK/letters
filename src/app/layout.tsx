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
      "LoveLink — Personalized Love Story, Valentine & Birthday Gift Websites (₹49)",
    template: "%s | LoveLink",
  },
  description:
    "Create a personalized surprise website for your girlfriend, boyfriend, or partner in 2 minutes. Perfect for Valentine's Day gifts, birthdays, anniversaries & proposals in India. Starting at ₹49.",
  keywords: [
    "valentine day gift for girlfriend",
    "valentine gift for boyfriend",
    "personalized love story website",
    "birthday surprise website for partner",
    "romantic digital gift india",
    "anniversary gift website",
    "will you marry me proposal website",
    "unique gift for partner under 100",
    "lovelink",
  ],
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "https://lovelink.in"
  ),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title:
      "LoveLink — Gift a Personalized Love Story, Valentine & Birthday Website",
    description:
      "Turn your couple photos, love letter, and Spotify song into a romantic surprise website in 2 minutes. Instant WhatsApp link starting at ₹49.",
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
      <body className="min-h-screen bg-[#fff9fb] text-[#1f1218] antialiased selection:bg-rose-200 selection:text-rose-900">
        {children}
      </body>
    </html>
  );
}
