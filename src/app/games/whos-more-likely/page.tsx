import type { Metadata } from "next";
import Link from "next/link";
import { Eye, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MiniGameCreator } from "@/components/games/MiniGameCreator";
import { GameSeoSection } from "@/components/games/GameSeoSection";

const TITLE =
  "Who's More Likely To? Couple Game Online (Just ₹9) | LoveLink";
const DESCRIPTION =
  "Create a personalised Who's More Likely To couple challenge online with custom prompts, match score, WhatsApp share, and 9:16 Story card for just ₹9.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://www.lovelink.in/games/whos-more-likely" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://www.lovelink.in/games/whos-more-likely",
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

export default function WhosMoreLikelyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0]">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Couple Games (₹9)", href: "/games" },
            { label: "Who's More Likely To?", href: "/games/whos-more-likely" },
          ]}
        />

        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/60 bg-white px-4 py-1.5 text-xs font-bold text-[#7A1830] shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
            Viral Couple Challenge • Just ₹9
          </span>
          <h1 className="mt-4 font-serif text-3xl font-bold text-[#2A1118] sm:text-5xl">
            Who&apos;s More{" "}
            <span className="italic text-gradient-romantic">Likely To?</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#2A1118]/75 sm:text-base">
            Pick your answers to up to 12 funny relationship prompts and see if
            your partner agrees — complete with a downloadable 9:16 Vibe Score
            Card.
          </p>

          <div className="mt-5 flex justify-center">
            <Link
              href="/s/demo-likely"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-full border border-[#DFCFC3] bg-white px-5 py-2.5 text-xs font-bold text-[#4E1818] shadow-xs hover:bg-[#F1E6DB]"
            >
              <Eye className="h-4 w-4 text-[#7A1830]" />
              Play Live Demo →
            </Link>
          </div>
        </div>

        <MiniGameCreator mode="likely" />
        <GameSeoSection gameKey="likely" />
      </main>
      <Footer />
    </div>
  );
}
