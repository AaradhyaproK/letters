import type { Metadata } from "next";
import Link from "next/link";
import { Eye, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { MiniGameCreator } from "@/components/games/MiniGameCreator";
import { GameSeoSection } from "@/components/games/GameSeoSection";

const TITLE =
  "Our Couple Wrapped — Relationship Story Card Online (₹9) | LoveLink";
const DESCRIPTION =
  "Create a Spotify-Wrapped style Couple Story with auto-calculated Days Together, inside jokes, top 3 memories, and a 9:16 Instagram Story card for just ₹9.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://www.lovelink.in/games/couple-wrapped" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://www.lovelink.in/games/couple-wrapped",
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

export default function CoupleWrappedPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0]">
      <Navbar />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Couple Games (₹9)", href: "/games" },
            { label: "Our Couple Wrapped", href: "/games/couple-wrapped" },
          ]}
        />

        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/60 bg-white px-4 py-1.5 text-xs font-bold text-[#7A1830] shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
            4-Slide Story Reveal • Just ₹9
          </span>
          <h1 className="mt-4 font-serif text-3xl font-bold text-[#2A1118] sm:text-5xl">
            Our{" "}
            <span className="italic text-gradient-romantic">
              Couple Wrapped
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#2A1118]/75 sm:text-base">
            Turn your Days Together, inside jokes, and top 3 core memories into
            a tap-through Wrapped story with a 9:16 Instagram Story summary card.
          </p>

          <div className="mt-5 flex justify-center">
            <Link
              href="/s/demo-wrapped"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-full border border-[#DFCFC3] bg-white px-5 py-2.5 text-xs font-bold text-[#4E1818] shadow-xs hover:bg-[#F1E6DB]"
            >
              <Eye className="h-4 w-4 text-[#7A1830]" />
              Play Live Demo →
            </Link>
          </div>
        </div>

        <MiniGameCreator mode="wrapped" />
        <GameSeoSection gameKey="wrapped" />
      </main>
      <Footer />
    </div>
  );
}
