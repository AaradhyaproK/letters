"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  Shuffle,
  Sparkles,
} from "lucide-react";
import {
  PolaroidLoveNote,
  StoryStatsBar,
} from "@/components/surprise/StoryChrome";
import { downloadKeepsakeBookCard } from "@/lib/download-book-card";
import { WebsiteData } from "@/types/website";

const DEFAULT_REASONS = [
  "The way your smile lights up my worst days instantly.",
  "How you make even ordinary errands feel like an adventure.",
  "Your kindness, warmth, and the way you care so deeply.",
  "Every late-night conversation where time just disappears.",
  "Because life is simply better with you in it.",
];

export function ReasonsTemplate({
  website,
  nightMode = false,
}: {
  website: WebsiteData;
  nightMode?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const [downloadingCard, setDownloadingCard] = useState(false);
  const [downloadedCard, setDownloadedCard] = useState(false);

  const reasons =
    website.extraData?.reasons && website.extraData.reasons.length > 0
      ? website.extraData.reasons
      : DEFAULT_REASONS;
  const currentReason = reasons[index % reasons.length];

  const triggerMiniConfetti = async () => {
    try {
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 90,
        spread: 75,
        origin: { y: 0.6 },
        colors: ["#9E1E2B", "#F43F5E", "#FBBF24", "#FAF6F0"],
      });
    } catch {
      // ignore
    }
  };

  const nextReason = () => {
    const nextIdx = (index + 1) % reasons.length;
    setIndex(nextIdx);
    if (nextIdx === reasons.length - 1) {
      triggerMiniConfetti();
    }
  };

  const prevReason = () => {
    setIndex((prev) => (prev - 1 + reasons.length) % reasons.length);
  };

  const shuffleReason = () => {
    if (reasons.length <= 1) return;
    let next = Math.floor(Math.random() * reasons.length);
    if (next === index) next = (index + 1) % reasons.length;
    setIndex(next);
  };

  return (
    <div className="space-y-8">
      {/* Main Hero & Interactive Love-Note Deck */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative overflow-hidden rounded-[2rem] border shadow-2xl ${
          nightMode
            ? "border-rose-900/60 bg-[#2a1224]/95 text-rose-50"
            : "border-[#E8DAD0] bg-white/95 text-[#2A1118] shadow-[#4E1818]/10"
        }`}
      >
        {/* Luxury Candlelit Jar-of-Notes Banner */}
        <div className="relative h-64 w-full overflow-hidden sm:h-72">
          <motion.img
            src="/images/editorial/reasons-love-jar.webp"
            alt="Jar of handwritten love notes on burgundy velvet"
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#240614] via-[#240614]/50 to-black/25" />

          {/* Floating Golden Sparkles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {[
              { left: "14%", top: "24%", delay: 0 },
              { left: "84%", top: "22%", delay: 1.0 },
              { left: "24%", top: "68%", delay: 1.5 },
              { left: "75%", top: "62%", delay: 0.5 },
            ].map((s, i) => (
              <motion.span
                key={i}
                animate={{ opacity: [0.25, 0.9, 0.25], y: [-5, 5, -5] }}
                transition={{
                  duration: 3.8,
                  repeat: Infinity,
                  delay: s.delay,
                  ease: "easeInOut",
                }}
                style={{ left: s.left, top: s.top }}
                className="absolute text-sm text-amber-200"
              >
                ✦
              </motion.span>
            ))}
          </div>

          <div className="absolute inset-x-0 top-4 flex items-center justify-between px-5 sm:px-8">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FAF6F0]/95 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#5E1423] shadow-sm">
              <Heart className="h-3.5 w-3.5 fill-[#7A1830] text-[#7A1830]" />
              Reasons I Love You
            </span>
            <span className="font-script text-xl text-amber-200 drop-shadow">
              Just a few of a million... ♡
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-5 px-5 text-center text-[#FAF6F0] sm:px-8">
            <h2 className="font-serif text-3xl font-bold leading-tight drop-shadow sm:text-5xl">
              Why I Adore You, {website.names.partner}
            </h2>
            <p className="mt-1.5 text-xs text-rose-100/80 sm:text-sm">
              {reasons.length} handwritten reasons from {website.names.sender}
            </p>
          </div>
        </div>

        {/* Responsive Love-Note Deck: 1 card on mobile, 2 cards side-by-side on desktop */}
        <div className="px-5 py-8 sm:px-9 sm:py-10">
          <div className="mx-auto max-w-4xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="grid gap-6 md:grid-cols-2"
              >
                {[0, 1].map((offset) => {
                  if (offset === 1 && reasons.length < 2) return null;
                  const cardIdx = (index + offset) % reasons.length;
                  const cardReason = reasons[cardIdx];
                  const cardPhoto =
                    website.photos.length > 0
                      ? website.photos[cardIdx % website.photos.length]
                      : "/images/editorial/reasons-love-jar.webp";

                  return (
                    <div
                      key={cardIdx}
                      className={`relative flex flex-col overflow-hidden rounded-3xl border-2 shadow-xl ${
                        offset === 1 ? "hidden md:flex" : "flex"
                      } ${
                        nightMode
                          ? "border-rose-800 bg-[#35172e] text-rose-50"
                          : "border-[#E5D7C6] bg-[#FAF6F0] text-[#2A1118]"
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#EDE3D5]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={cardPhoto}
                          alt={`Reason ${cardIdx + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute left-3.5 top-3.5 rounded-full bg-[#4E1818]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#FAF6F0] shadow">
                          Note #{cardIdx + 1} of {reasons.length}
                        </span>
                      </div>

                      <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                        <p
                          className={`font-script text-2xl leading-snug sm:text-3xl ${
                            nightMode ? "text-rose-100" : "text-[#7A1830]"
                          }`}
                        >
                          &ldquo;{cardReason}&rdquo;
                        </p>
                        <p
                          className={`mt-2.5 font-serif text-xs italic ${
                            nightMode
                              ? "text-rose-200/75"
                              : "text-[#4E1818]/75"
                          }`}
                        >
                          — {website.names.sender}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            {/* Progress Dots */}
            <div className="mt-6 flex items-center justify-center gap-1.5">
              {reasons.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`Go to reason ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    i === index
                      ? "w-6 bg-[#7A1830]"
                      : "w-2 bg-[#7A1830]/25 hover:bg-[#7A1830]/50"
                  }`}
                />
              ))}
            </div>

            {/* Deck Controls */}
            <div className="mx-auto mt-4 flex max-w-md items-center gap-2.5">
              <button
                type="button"
                onClick={prevReason}
                aria-label="Previous reason"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#DFCFC3] bg-white text-[#4E1818] shadow-sm transition-colors hover:bg-[#F5EFE6]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={nextReason}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-gradient-romantic px-5 py-3 text-sm font-bold text-[#FAF6F0] shadow-lg shadow-[#4E1818]/25 transition-transform hover:scale-[1.02] active:scale-95"
              >
                Next Reason
                <ChevronRight className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={shuffleReason}
                aria-label="Pick a random reason"
                title="Pick a random note"
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#DFCFC3] bg-white text-[#4E1818] shadow-sm transition-colors hover:bg-[#F5EFE6]"
              >
                <Shuffle className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Deep Burgundy Velvet "All Reasons Keepsake Wall" + Downloadable Card */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#4F101A] via-[#6B1523] to-[#360911] px-5 py-10 text-[#FAF6F0] shadow-2xl sm:px-9 sm:py-12"
      >
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            Every Single Reason
          </span>
          <h3 className="mt-3 font-serif text-3xl font-bold sm:text-4xl">
            Notes Straight From My Heart
          </h3>
          <p className="mt-1.5 text-xs text-rose-100/75 sm:text-sm">
            Tap any note below to highlight it on your deck above.
          </p>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {reasons.map((reason, idx) => {
            const isActive = idx === index;
            return (
              <motion.button
                key={idx}
                type="button"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setIndex(idx)}
                className={`relative flex flex-col justify-between rounded-2xl border p-5 text-left transition-all ${
                  isActive
                    ? "border-amber-300 bg-[#FAF6F0] text-[#3D101A] shadow-[0_14px_35px_rgba(0,0,0,0.4)] ring-2 ring-amber-200/70"
                    : "border-[#E5D7C6]/30 bg-[#FAF6F0]/95 text-[#3D101A] shadow-lg hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#9E1E2B] font-serif text-xs font-bold text-[#FAF6F0] shadow">
                    {idx + 1 < 10 ? `0${idx + 1}` : idx + 1}
                  </span>
                  <Heart
                    className={`h-4 w-4 ${
                      isActive
                        ? "fill-[#9E1E2B] text-[#9E1E2B]"
                        : "text-[#9E1E2B]/40"
                    }`}
                  />
                </div>
                <p className="mt-3 font-serif text-sm font-medium leading-relaxed sm:text-base">
                  &ldquo;{reason}&rdquo;
                </p>
              </motion.button>
            );
          })}
        </div>

        {/* Download Keepsake Card Action */}
        <div className="mt-8 flex flex-col items-center gap-3">
          <div className="flex items-center justify-center gap-2 text-xs font-medium tracking-wider text-[#FAF6F0]/75">
            <span className="font-serif text-sm font-semibold text-[#FAF6F0]">
              LoveLink
            </span>
            <span>•</span>
            <span>lovelink.in</span>
          </div>

          <button
            type="button"
            disabled={downloadingCard}
            onClick={async () => {
              setDownloadingCard(true);
              try {
                await downloadKeepsakeBookCard({
                  slug: website.slug,
                  partnerName: website.names.partner,
                  senderName: website.names.sender,
                  note: currentReason,
                  photos:
                    website.photos.length > 0
                      ? website.photos
                      : ["/images/editorial/reasons-love-jar.webp"],
                  headingTop: "Reasons I Love You",
                });
                setDownloadedCard(true);
                setTimeout(() => setDownloadedCard(false), 2500);
              } finally {
                setDownloadingCard(false);
              }
            }}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#FAF6F0]/25 bg-[#FAF6F0] px-6 py-2.5 text-xs font-bold text-[#4E1818] shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-60 sm:text-sm"
          >
            {downloadedCard ? (
              <>
                <Check className="h-4 w-4 text-emerald-700" />
                Keepsake Card Downloaded!
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                {downloadingCard
                  ? "Generating High-Res Card..."
                  : "Download This Reason as Keepsake Card (PNG)"}
              </>
            )}
          </button>
        </div>
      </motion.section>

      <StoryStatsBar website={website} nightMode={nightMode} />
      <PolaroidLoveNote website={website} nightMode={nightMode} />
    </div>
  );
}
