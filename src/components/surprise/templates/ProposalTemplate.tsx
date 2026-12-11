"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  Gem,
  Heart,
  Infinity as InfinityIcon,
  Star,
  X,
} from "lucide-react";
import { HeartSwirlSvg } from "@/components/surprise/StoryChrome";
import { WebsiteData } from "@/types/website";

export function ProposalTemplate({
  website,
  nightMode = false,
}: {
  website: WebsiteData;
  nightMode?: boolean;
}) {
  const [accepted, setAccepted] = useState(false);
  const [noOffset, setNoOffset] = useState({ x: 0, y: 0 });
  const [noAttempts, setNoAttempts] = useState(0);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const coverPhoto =
    website.photos[0] ||
    "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=900&q=80";

  const dodgeNoButton = () => {
    const x = Math.round((Math.random() - 0.5) * 200);
    const y = Math.round((Math.random() - 0.5) * 120);
    setNoOffset({ x, y });
    setNoAttempts((c) => c + 1);
  };

  const handleYes = async () => {
    setAccepted(true);
    try {
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 160,
        spread: 95,
        origin: { y: 0.6 },
        colors: ["#f43f5e", "#ec4899", "#a855f7", "#fbbf24"],
      });
    } catch {
      // ignore
    }
  };

  const scrollByCard = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.min(el.clientWidth * 0.8, 300);
    el.scrollBy({ left: dir === "left" ? -step : step, behavior: "smooth" });
  };

  const proposalStats = [
    {
      icon: InfinityIcon,
      title: "Together Forever",
      sub: "...and beyond ♡",
      color: "text-rose-500",
    },
    {
      icon: Heart,
      title: "Countless Memories",
      sub: "and many more ♡",
      color: "text-pink-500",
    },
    {
      icon: Star,
      title: "One True Love",
      sub: `${website.names.partner} ♡`,
      color: "text-rose-500",
    },
    {
      icon: Crown,
      title: "My Queen",
      sub: "Always ♡",
      color: "text-rose-600",
    },
  ];

  return (
    <div className="space-y-8">
      {/* Main Proposal Card */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative overflow-visible rounded-[2rem] border p-5 shadow-2xl sm:p-9 ${
          nightMode
            ? "border-rose-900/60 bg-[#2a1224]/95 text-rose-50"
            : "border-rose-100 bg-white/95 text-rose-950 shadow-rose-500/15"
        }`}
      >
        {/* Top Row: My Proposal + Forever starts with you */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3.5 py-1 text-[11px] font-extrabold tracking-wide text-rose-700">
            <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
            My Proposal
          </span>
          <span className="font-script text-lg text-rose-500">
            Forever starts with you... ♡
          </span>
        </div>

        {/* Centered Title + Heart Divider */}
        <div className="mt-4 text-center">
          <h2 className="font-serif text-2xl font-bold sm:text-4xl">
            A Special Question for You...
          </h2>
          <div className="mt-2 flex items-center justify-center gap-2 text-rose-400">
            <span className="h-px w-12 bg-rose-300" />
            <Heart className="h-4 w-4 fill-rose-400 text-rose-400" />
            <span className="h-px w-12 bg-rose-300" />
          </div>
        </div>

        {/* 2-Column Polaroid + Love Letter & Buttons */}
        <div className="mt-8 grid items-center gap-8 md:grid-cols-12">
          {/* Tilted Polaroid with Heart Paperclip */}
          <div className="flex justify-center md:col-span-5">
            <div className="relative -rotate-3 transition-transform duration-300 hover:rotate-0">
              <Heart
                aria-hidden="true"
                className="absolute -left-2 -top-3 z-10 h-7 w-7 -rotate-12 text-rose-500 drop-shadow"
              />
              <div className="w-56 rounded-xl border border-rose-100 bg-white p-3 pb-5 text-rose-950 shadow-2xl shadow-rose-500/15 sm:w-64">
                <div className="overflow-hidden rounded-lg bg-rose-50">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverPhoto}
                    alt={`${website.names.sender} and ${website.names.partner}`}
                    className="aspect-[4/4] w-full object-cover"
                  />
                </div>
                <p className="mt-3 text-center font-script text-xl font-bold text-rose-800">
                  You &amp; Me ♡
                </p>
              </div>
            </div>
          </div>

          {/* Right Column: Message + YES / MAYBE Buttons */}
          <div className="text-center md:col-span-7">
            <p
              className={`whitespace-pre-line font-serif text-base italic leading-relaxed sm:text-lg ${
                nightMode ? "text-rose-100/90" : "text-rose-950/85"
              }`}
            >
              {website.message}
            </p>

            {!accepted ? (
              <>
                <p className="mt-5 font-script text-3xl font-bold text-rose-700 sm:text-4xl">
                  {website.extraData?.proposalQuestion || "So... will you marry me?"}
                </p>
                <div className="mx-auto mt-1 flex justify-center text-rose-400">
                  <HeartSwirlSvg className="h-5 w-24" />
                </div>

                {noAttempts > 0 && (
                  <p className="mt-2 text-xs font-semibold text-rose-500">
                    Haha nice try! That button won&apos;t let you say no 😉
                  </p>
                )}

                <div className="relative mt-5 flex min-h-[76px] flex-wrap items-center justify-center gap-4">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleYes}
                    className="inline-flex min-h-[50px] items-center gap-2 rounded-full bg-gradient-to-r from-rose-700 via-rose-600 to-pink-600 px-8 py-3 text-sm font-bold text-white shadow-xl shadow-rose-600/35"
                  >
                    <Gem className="h-4 w-4" />
                    Yes, I Do! ♡
                  </motion.button>

                  <motion.button
                    type="button"
                    animate={{ x: noOffset.x, y: noOffset.y }}
                    transition={{ type: "spring", stiffness: 360, damping: 20 }}
                    onMouseEnter={dodgeNoButton}
                    onPointerEnter={dodgeNoButton}
                    onTouchStart={dodgeNoButton}
                    onClick={dodgeNoButton}
                    className={`inline-flex min-h-[48px] items-center gap-1.5 rounded-full border px-6 py-2.5 text-sm font-semibold shadow-sm ${
                      nightMode
                        ? "border-rose-700 bg-rose-950/70 text-rose-200"
                        : "border-rose-200 bg-rose-50 text-rose-800"
                    }`}
                  >
                    <X className="h-4 w-4" />
                    Maybe...?
                  </motion.button>
                </div>
              </>
            ) : (
              <motion.div
                initial={{ scale: 0.85, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="mt-6 rounded-2xl bg-gradient-to-r from-rose-600 to-pink-600 p-5 text-white shadow-xl"
              >
                <div className="text-4xl">💍❤️🎉</div>
                <h3 className="mt-2 font-serif text-2xl font-bold">
                  She Said YES!
                </h3>
                <p className="mt-1 text-xs text-white/90">
                  {website.names.sender} &amp; {website.names.partner} — forever
                  starts right now.
                </p>
              </motion.div>
            )}
          </div>
        </div>

        {/* Decorative Rose Accent */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-3 right-4 text-3xl drop-shadow"
        >
          🌹
        </span>
      </motion.section>

      {/* 4-Column Proposal Stats Bar */}
      <section
        className={`grid grid-cols-2 divide-y divide-rose-100/80 rounded-3xl border shadow-lg sm:grid-cols-4 sm:divide-x sm:divide-y-0 ${
          nightMode
            ? "border-rose-900/60 bg-[#2a1224]/90 text-rose-50 divide-rose-900/50"
            : "border-rose-100 bg-white/90 text-rose-950 shadow-rose-500/5"
        } backdrop-blur-md`}
      >
        {proposalStats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="flex flex-col items-center justify-center px-3 py-4 text-center"
            >
              <Icon className={`h-5 w-5 ${item.color}`} />
              <span className="mt-1.5 font-serif text-sm font-bold sm:text-base">
                {item.title}
              </span>
              <span
                className={`font-script text-sm ${
                  nightMode ? "text-rose-200/75" : "text-rose-950/65"
                }`}
              >
                {item.sub}
              </span>
            </div>
          );
        })}
      </section>

      {/* Romantic Footer Quote */}
      <div className="flex items-center justify-center gap-3 py-2 text-rose-600">
        <span className="h-px w-10 bg-rose-300" />
        <p className="font-script text-2xl font-bold">
          I found my forever in you ♡
        </p>
        <span className="h-px w-10 bg-rose-300" />
      </div>

      {/* Horizontal Memory Strip for Additional Photos */}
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
              Our Moments Together ({website.photos.length})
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
                  alt={`Couple moment ${idx + 1}`}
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
