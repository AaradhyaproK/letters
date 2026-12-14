"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Flame,
  Gift,
  Heart,
  Sparkles,
} from "lucide-react";
import {
  HeartSwirlSvg,
  MemorySlideshow,
  PolaroidLoveNote,
  StoryStatsBar,
} from "@/components/surprise/StoryChrome";
import { downloadKeepsakeBookCard } from "@/lib/download-book-card";
import { WebsiteData } from "@/types/website";

const BIRTHDAY_WISHES = [
  { id: "joy", label: "Endless Joy", sub: "Brightest days ahead" },
  { id: "love", label: "Deepest Love", sub: "Always cherished" },
  { id: "dreams", label: "Every Dream", sub: "Coming true for you" },
  { id: "laughs", label: "Midnight Laughs", sub: "Moments we treasure" },
  { id: "forever", label: "Our Forever", sub: "Hand in hand" },
];

export function BirthdayTemplate({
  website,
  nightMode = false,
}: {
  website: WebsiteData;
  nightMode?: boolean;
}) {
  const wishes =
    website.extraData?.birthdayWishes && website.extraData.birthdayWishes.length > 0
      ? website.extraData.birthdayWishes
      : BIRTHDAY_WISHES;
  const [litWishes, setLitWishes] = useState<boolean[]>(
    Array(wishes.length).fill(false)
  );
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [downloadingCard, setDownloadingCard] = useState(false);
  const [downloadedCard, setDownloadedCard] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const litCount = litWishes.filter(Boolean).length;
  const allLit = litCount === wishes.length;
  const coverPhoto =
    website.photos[0] || "/images/editorial/birthday-cake-editorial.webp";

  const handleBlowCandles = async () => {
    const next = !candlesBlown;
    setCandlesBlown(next);
    if (next) {
      try {
        const confetti = (await import("canvas-confetti")).default;
        confetti({
          particleCount: 140,
          spread: 90,
          origin: { y: 0.45 },
          colors: ["#fbbf24", "#f59e0b", "#f43f5e", "#faf6f0"],
        });
      } catch {
        // ignore
      }
    }
  };

  const lightWish = async (idx: number) => {
    if (litWishes[idx]) return;
    const next = [...litWishes];
    next[idx] = true;
    setLitWishes(next);

    if (next.every(Boolean)) {
      try {
        const confetti = (await import("canvas-confetti")).default;
        confetti({
          particleCount: 160,
          spread: 100,
          origin: { y: 0.55 },
          colors: ["#a855f7", "#ec4899", "#f43f5e", "#facc15"],
        });
      } catch {
        // ignore
      }
    }
  };

  const scrollByCard = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.min(el.clientWidth * 0.8, 300);
    el.scrollBy({ left: dir === "left" ? -step : step, behavior: "smooth" });
  };

  return (
    <div className="space-y-8">
      {/* Main Birthday Card */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative overflow-hidden rounded-[2rem] border shadow-2xl ${
          nightMode
            ? "border-rose-900/60 bg-[#2a1224]/95 text-rose-50"
            : "border-[#E8DAD0] bg-white/95 text-[#2A1118] shadow-[#4E1818]/10"
        }`}
      >
        {/* Luxury Twilight Birthday Celebration Banner */}
        <div className="relative h-72 w-full overflow-hidden sm:h-80">
          {/* Slow cinematic Ken Burns breath on the cake scene */}
          <motion.img
            src="/images/editorial/birthday-cake-editorial.webp"
            alt="Candlelit birthday celebration"
            animate={{ scale: candlesBlown ? 1.06 : [1, 1.035, 1] }}
            transition={
              candlesBlown
                ? { duration: 1.2, ease: "easeOut" }
                : { duration: 14, repeat: Infinity, ease: "easeInOut" }
            }
            className={`h-full w-full object-cover transition-[filter] duration-1000 ${
              candlesBlown ? "brightness-75 contrast-105" : "brightness-100"
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#240614] via-[#240614]/45 to-black/25" />

          {/* Interactive Flickering Candlelight Aura / Rising Wish Dust */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {!candlesBlown ? (
              <motion.div
                animate={{ opacity: [0.35, 0.7, 0.35], scale: [0.95, 1.08, 0.95] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute left-1/2 top-[34%] h-28 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/25 blur-2xl"
              />
            ) : (
              [
                { left: "44%", delay: 0 },
                { left: "48%", delay: 0.15 },
                { left: "52%", delay: 0.08 },
                { left: "56%", delay: 0.22 },
              ].map((smoke, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0.9, y: 0, scale: 0.8 }}
                  animate={{ opacity: 0, y: -70, scale: 1.4 }}
                  transition={{ duration: 1.8, delay: smoke.delay, ease: "easeOut" }}
                  style={{ left: smoke.left, top: "36%" }}
                  className="absolute text-base text-amber-200"
                >
                  ✨
                </motion.span>
              ))
            )}

            {[
              { left: "12%", top: "24%", delay: 0 },
              { left: "82%", top: "20%", delay: 0.9 },
              { left: "26%", top: "64%", delay: 1.5 },
              { left: "72%", top: "58%", delay: 0.4 },
            ].map((s, i) => (
              <motion.span
                key={i}
                animate={{ opacity: [0.25, 0.95, 0.25], y: [-5, 5, -5] }}
                transition={{
                  duration: 3.6,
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
              <Gift className="h-3.5 w-3.5 text-[#7A1830]" />
              Birthday Surprise
            </span>
            <span className="font-script text-xl text-amber-200 drop-shadow">
              {candlesBlown ? "Wish sent to the stars ✨" : "Make a wish... ♡"}
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-4 px-5 text-center text-[#FAF6F0] sm:px-8">
            <h2 className="font-serif text-3xl font-bold leading-tight drop-shadow sm:text-5xl">
              Happy{" "}
              {website.extraData?.birthdayAge
                ? `${website.extraData.birthdayAge} `
                : ""}
              Birthday, {website.names.partner}!
            </h2>
            <div className="mt-2.5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleBlowCandles}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold shadow-lg transition-transform hover:scale-105 active:scale-95 ${
                  candlesBlown
                    ? "border border-amber-200/40 bg-black/40 text-amber-100 backdrop-blur-md"
                    : "bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 text-[#2E0E12]"
                }`}
              >
                <Flame className="h-3.5 w-3.5" />
                {candlesBlown
                  ? "Wish Made ✨ (Tap to Relight)"
                  : "Blow Out Candles & Make a Wish"}
              </button>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-9">
          {/* 2-Column Interactive Wish Lanterns + Slideshow */}
          <div className="grid items-center gap-7 md:grid-cols-12">
          {/* Left: Luxury Velvet Wish Lanterns Panel */}
          <div className="relative overflow-hidden rounded-3xl border border-rose-300/30 bg-gradient-to-b from-[#2b0b26] via-[#4d1338] to-[#7c1d4c] p-5 text-white shadow-xl md:col-span-5">
            <div className="text-center">
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-amber-200">
                Light {wishes.length} Birthday Wishes ({litCount}/{wishes.length})
              </p>
              <p className="mt-1 text-xs text-rose-100/75">
                Tap each lantern to send a wish into the sky
              </p>
            </div>

            <div className="mt-4 space-y-2.5">
              {wishes.map((wish, idx) => {
                const isLit = litWishes[idx];
                return (
                  <motion.button
                    key={wish.label + idx}
                    type="button"
                    onClick={() => lightWish(idx)}
                    whileHover={{ scale: isLit ? 1 : 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border px-3.5 py-2.5 text-left transition-all ${
                      isLit
                        ? "border-amber-300/60 bg-gradient-to-r from-amber-500/25 via-rose-500/25 to-purple-500/25 shadow-[0_0_18px_rgba(251,191,36,0.28)]"
                        : "border-white/15 bg-white/10 hover:bg-white/15"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all ${
                          isLit
                            ? "bg-gradient-to-br from-amber-300 to-orange-500 text-rose-950 shadow-[0_0_14px_rgba(251,191,36,0.75)]"
                            : "bg-white/10 text-rose-200"
                        }`}
                      >
                        {isLit ? (
                          <Flame className="h-4 w-4 fill-rose-950/20" />
                        ) : (
                          <Sparkles className="h-4 w-4" />
                        )}
                      </span>
                      <div>
                        <p className="text-xs font-bold tracking-wide text-white">
                          {wish.label}
                        </p>
                        <p className="text-[11px] text-rose-100/70">
                          {wish.sub}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${
                        isLit
                          ? "bg-amber-300 text-rose-950"
                          : "border border-white/25 text-white/40"
                      }`}
                    >
                      {isLit ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            {allLit && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 rounded-2xl border border-amber-300/40 bg-amber-400/20 px-3 py-2 text-center text-xs font-bold text-amber-100"
              >
                All {wishes.length} Wishes Lit — Happy Birthday,{" "}
                {website.names.partner}!
              </motion.div>
            )}
          </div>

          {/* Right Slideshow */}
          <div className="md:col-span-7">
            <MemorySlideshow
              photos={website.photos}
              partnerName={website.names.partner}
            />
          </div>
        </div>
        </div>
      </motion.section>

      {/* Editorial Birthday Keepsake Card Spread + PNG Download */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        className="relative overflow-hidden rounded-[2rem] bg-[#3B0C16] px-5 py-10 text-center text-[#FAF6F0] shadow-2xl sm:px-10 sm:py-14"
      >
        {/* Generated Editorial Flat-Lay Backdrop */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/editorial/birthday-keepsake-card.webp"
          alt="Birthday keepsake stationery backdrop"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2B0710]/80 via-[#3D0D18]/70 to-[#24050C]/90"
        />

        <div className="relative z-10 mx-auto max-w-3xl">
          <p className="font-script text-xl text-amber-200 sm:text-2xl">
            Happy{" "}
            {website.extraData?.birthdayAge
              ? `${website.extraData.birthdayAge} `
              : ""}
            Birthday
          </p>
          <h3 className="mt-1 font-serif text-3xl font-semibold leading-tight text-[#FAF6F0] sm:text-5xl">
            A wish only{" "}
            <span className="italic font-normal">you could hold.</span>
          </h3>
          <div className="mx-auto mt-3 flex max-w-xs items-center justify-center gap-3 text-amber-200/80">
            <span className="h-px flex-1 bg-amber-200/40" />
            <Sparkles className="h-3.5 w-3.5 text-amber-200" />
            <span className="h-px flex-1 bg-amber-200/40" />
          </div>

          {/* Open Cotton-Paper Keepsake Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="relative mx-auto mt-8 grid overflow-hidden rounded-2xl border border-[#E5D7C6] bg-[#F6EFE3] text-left shadow-[0_25px_60px_rgba(0,0,0,0.5)] sm:grid-cols-2"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/10 to-transparent sm:block"
            />

            {/* Left Page: 1 or 2 Polaroid Photos */}
            <div className="flex items-center justify-center gap-3 p-5 sm:p-7">
              {website.photos.length >= 2 ? (
                <>
                  <div className="w-1/2 -rotate-2 rounded-md border border-[#E6DAC8] bg-white p-2 pb-5 shadow-md transition-transform hover:rotate-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={website.photos[0]}
                      alt={`${website.names.partner} birthday memory 1`}
                      className="aspect-[3/4] w-full rounded-xs object-cover"
                    />
                  </div>
                  <div className="w-1/2 rotate-1 rounded-md border border-[#E6DAC8] bg-white p-2 pb-5 shadow-md transition-transform hover:rotate-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={website.photos[1]}
                      alt={`${website.names.partner} birthday memory 2`}
                      className="aspect-[3/4] w-full rounded-xs object-cover"
                    />
                  </div>
                </>
              ) : (
                <div className="w-48 -rotate-1 rounded-md border border-[#E6DAC8] bg-white p-2.5 pb-6 shadow-md transition-transform hover:rotate-0 sm:w-56">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverPhoto}
                    alt={website.names.partner}
                    className="aspect-[3/4] w-full rounded-xs object-cover"
                  />
                </div>
              )}
            </div>

            {/* Right Page: Handwritten Crimson Script Note + Names */}
            <div className="flex flex-col items-center justify-center p-6 text-center sm:p-8">
              <p className="font-script text-xl text-[#9E1E2B]/85 sm:text-2xl">
                For {website.names.partner},
              </p>
              <p className="mt-2 font-script text-2xl leading-relaxed text-[#9E1E2B] sm:text-3xl">
                {website.message.trim().length > 90
                  ? `${website.message.trim().slice(0, 88).trimEnd()}…`
                  : website.message.trim() ||
                    "Wishing you a year filled with love, laughter, and magic."}
              </p>
              <motion.svg
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                viewBox="0 0 40 36"
                className="mt-3 h-7 w-7 text-[#9E1E2B]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M20 31 C11 23, 4 17, 4 10.5 C4 6.5, 7.2 3.5, 11 3.5 C14.5 3.5, 17.5 5.8, 20 9 C22.5 5.8, 25.5 3.5, 29 3.5 C32.8 3.5, 36 6.5, 36 10.5 C36 17, 29 23, 20 31 Z" />
              </motion.svg>
              <p className="mt-2 font-script text-xl text-[#9E1E2B]/90 sm:text-2xl">
                — {website.names.sender}
              </p>
            </div>
          </motion.div>

          {/* LoveLink Branding + Download Button */}
          <div className="mt-7 flex flex-col items-center gap-3">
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
                  const noteText =
                    website.message.trim().length > 90
                      ? `${website.message.trim().slice(0, 88).trimEnd()}…`
                      : website.message.trim() ||
                        "Wishing you endless happiness, love and magic.";
                  await downloadKeepsakeBookCard({
                    slug: website.slug,
                    partnerName: website.names.partner,
                    senderName: website.names.sender,
                    note: noteText,
                    photos:
                      website.photos.length > 0 ? website.photos : [coverPhoto],
                    headingTop: website.extraData?.birthdayAge
                      ? `Happy ${website.extraData.birthdayAge} Birthday!`
                      : "Happy Birthday!",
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
                  Birthday Keepsake Card Downloaded!
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  {downloadingCard
                    ? "Generating High-Res Card..."
                    : "Download Birthday Keepsake Card (PNG)"}
                </>
              )}
            </button>
          </div>
        </div>
      </motion.section>

      {/* Birthday Wish Quote & CTA */}
      <div className="space-y-4 py-2 text-center">
        <p className="font-script text-2xl font-bold text-rose-700 sm:text-3xl">
          Wishing you endless happiness, love and success... ♡
        </p>
        <div className="mx-auto flex justify-center text-rose-400">
          <HeartSwirlSvg className="h-5 w-24" />
        </div>
        <a
          href="#birthday-note"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-purple-600 px-6 py-2 text-xs font-bold text-white shadow-lg shadow-rose-500/25 transition-transform hover:scale-105"
        >
          <Heart className="h-3.5 w-3.5 fill-white" />
          Enjoy Your Special Day ♡
        </a>
      </div>

      <StoryStatsBar website={website} nightMode={nightMode} />

      <div id="birthday-note">
        <PolaroidLoveNote website={website} nightMode={nightMode} />
      </div>

      {/* Horizontal Memory Strip */}
      {website.photos.length > 1 && (
        <section
          className={`rounded-[2rem] border p-5 shadow-xl ${
            nightMode
              ? "border-rose-900/60 bg-[#2a1224]/90 text-rose-50"
              : "border-rose-100 bg-white/90 text-rose-950"
          }`}
        >
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold">
              Birthday Memories ({website.photos.length})
            </h3>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => scrollByCard("left")}
                aria-label="Scroll photos left"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-700"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCard("right")}
                aria-label="Scroll photos right"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-700"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-color:#fda4af_transparent] [scrollbar-width:thin]"
          >
            {website.photos.map((photo, idx) => (
              <div
                key={photo + idx}
                className="w-48 shrink-0 snap-start overflow-hidden rounded-2xl border-2 border-white shadow-md sm:w-56"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo}
                  alt={`Birthday memory ${idx + 1}`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
