import type { Metadata } from "next";
import Link from "next/link";
import { Eye, Sparkles } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { QuizCreator } from "@/components/quiz/QuizCreator";
import { GameSeoSection } from "@/components/games/GameSeoSection";

const TITLE = "How Well Do You Know Me? Couple Quiz (Just ₹9) | LoveLink";
const DESCRIPTION =
  "Challenge your partner with up to 20 cute couple questions, instant playful reactions, and a downloadable 9:16 Soulmate Score Card. Only ₹9 one-time.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://www.lovelink.in/quiz" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://www.lovelink.in/quiz",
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

export default function CoupleQuizPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Couple Quiz (₹9)", href: "/quiz" },
          ]}
        />

        <div className="mb-10 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/60 bg-white px-4 py-1.5 text-xs font-bold text-[#7A1830] shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
            Viral Couple Challenge • Just ₹9
          </span>
          <h1 className="mt-4 font-serif text-3xl font-bold text-[#2A1118] sm:text-5xl">
            How Well Do You{" "}
            <span className="italic text-gradient-romantic">Know Me?</span>
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#2A1118]/75 sm:text-base">
            Pick up to 20 readymade or custom couple questions, add your{" "}
            <strong>&ldquo;How We Know Each Other&rdquo;</strong> story, and
            let your partner unlock a downloadable 9:16 Couple Score Card.
          </p>

          <div className="mt-5 flex justify-center">
            <Link
              href="/s/demo-quiz"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-full border border-[#DFCFC3] bg-white px-5 py-2.5 text-xs font-bold text-[#4E1818] shadow-xs hover:bg-[#F1E6DB]"
            >
              <Eye className="h-4 w-4 text-[#7A1830]" />
              Play Live Demo Quiz First →
            </Link>
          </div>
        </div>

        <QuizCreator />
        <GameSeoSection gameKey="quiz" />
      </main>

      <Footer />
    </div>
  );
}
