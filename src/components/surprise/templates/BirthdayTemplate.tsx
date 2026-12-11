"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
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
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const litCount = litWishes.filter(Boolean).length;
  const allLit = litCount === wishes.length;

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
        className={`rounded-[2rem] border p-5 shadow-2xl sm:p-9 ${
          nightMode
            ? "border-rose-900/60 bg-[#2a1224]/95 text-rose-50"
            : "border-purple-100 bg-white/95 text-rose-950 shadow-purple-500/10"
        }`}
      >
        {/* Top Badges */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white shadow-sm">
            <Gift className="h-3.5 w-3.5" />
            Birthday Surprise
          </span>
          <span className="font-script text-lg text-rose-500">
            Make a wish... ♡
          </span>
        </div>

        {/* Centered Title + Heart Divider */}
        <div className="mt-4 text-center">
          <h2 className="font-serif text-2xl font-bold sm:text-4xl">
            Happy {website.extraData?.birthdayAge ? `${website.extraData.birthdayAge} ` : ""}
            Birthday, {website.names.partner}!
          </h2>
          <div className="mt-2 flex items-center justify-center gap-2 text-rose-400">
            <span className="h-px w-12 bg-rose-300" />
            <Heart className="h-4 w-4 fill-rose-400 text-rose-400" />
            <span className="h-px w-12 bg-rose-300" />
          </div>
        </div>

        {/* 2-Column Interactive Wish Lanterns + Slideshow */}
        <div className="mt-7 grid items-center gap-7 md:grid-cols-12">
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
