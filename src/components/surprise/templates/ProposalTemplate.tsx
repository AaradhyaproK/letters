"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Crown,
  Download,
  Gem,
  Heart,
  Infinity as InfinityIcon,
  Star,
  X,
} from "lucide-react";
import { HeartSwirlSvg } from "@/components/surprise/StoryChrome";
import { downloadKeepsakeBookCard } from "@/lib/download-book-card";
import { WebsiteData } from "@/types/website";

export function ProposalTemplate({
  website,
  nightMode = false,
}: {
  website: WebsiteData;
  nightMode?: boolean;
}) {
  const [accepted, setAccepted] = useState(false);
  const [downloadingBook, setDownloadingBook] = useState(false);
  const [downloadedBook, setDownloadedBook] = useState(false);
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
        {/* Subtle Floating Romantic Sparkles */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-[2rem]"
        >
          {[
            { left: "8%", top: "14%", delay: 0, dur: 4.5, glyph: "✦" },
            { left: "88%", top: "18%", delay: 1.1, dur: 5.2, glyph: "♡" },
            { left: "14%", top: "82%", delay: 0.7, dur: 4.8, glyph: "♡" },
            { left: "84%", top: "76%", delay: 1.6, dur: 5.5, glyph: "✦" },
          ].map((item, idx) => (
            <motion.span
              key={idx}
              initial={{ opacity: 0.2, y: 0 }}
              animate={{
                opacity: [0.2, 0.75, 0.2],
                y: [-6, 8, -6],
                scale: [0.95, 1.15, 0.95],
              }}
              transition={{
                duration: item.dur,
                repeat: Infinity,
                delay: item.delay,
                ease: "easeInOut",
              }}
              style={{ left: item.left, top: item.top }}
              className="absolute text-sm text-rose-400/70"
            >
              {item.glyph}
            </motion.span>
          ))}
        </div>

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
          <motion.div
            initial={{ opacity: 0, scale: 0.94, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="flex justify-center md:col-span-5"
          >
            <div className="relative -rotate-3 transition-transform duration-300 hover:rotate-0">
              <motion.div
                animate={{ scale: [1, 1.15, 1], rotate: [-12, -6, -12] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -left-2 -top-3 z-10"
              >
                <Heart
                  aria-hidden="true"
                  className="h-7 w-7 fill-rose-500/20 text-rose-500 drop-shadow"
                />
              </motion.div>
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
          </motion.div>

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
                    whileHover={{ scale: 1.07 }}
                    whileTap={{ scale: 0.95 }}
                    animate={{
                      boxShadow: [
                        "0 10px 25px rgba(225, 29, 72, 0.3)",
                        "0 14px 36px rgba(225, 29, 72, 0.58)",
                        "0 10px 25px rgba(225, 29, 72, 0.3)",
                      ],
                    }}
                    transition={{
                      boxShadow: { duration: 2.2, repeat: Infinity, ease: "easeInOut" },
                    }}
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

      {/* Open-Book Keepsake Spread (1 or 2 Polaroid Photos + Handwritten Custom Note) */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#4F101A] via-[#6B1523] to-[#360911] px-5 py-10 text-center text-[#FAF6F0] shadow-2xl sm:px-10 sm:py-14"
      >
        {/* Warm diagonal window-light shadow overlay */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "linear-gradient(125deg, rgba(255,228,214,0.22) 0%, transparent 45%, rgba(0,0,0,0.35) 100%)",
          }}
        />

        {/* Peeking Wax-Sealed Envelope on Right */}
        <motion.div
          aria-hidden="true"
          animate={{ y: [-4, 4, -4], rotate: [12, 14, 12] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -right-10 top-1/2 hidden -translate-y-1/2 opacity-90 sm:block"
        >
          <div className="relative h-36 w-48 rounded-xl border border-[#DFCFC3] bg-[#EDE3D5] shadow-xl">
            <div className="absolute left-4 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-[#9E1B24] shadow-md ring-2 ring-[#7D1218]">
              <Heart className="h-4 w-4 fill-[#DF5C63] text-[#DF5C63]" />
            </div>
          </div>
        </motion.div>

        <div className="relative z-10 mx-auto max-w-3xl">
          <p className="font-script text-xl text-rose-200 sm:text-2xl">
            Will You Marry Me?
          </p>
          <h3 className="mt-1 font-serif text-3xl font-semibold leading-tight text-[#FAF6F0] sm:text-5xl">
            A note only{" "}
            <span className="italic font-normal">you could write.</span>
          </h3>
          <div className="mx-auto mt-3 flex max-w-xs items-center justify-center gap-3 text-rose-300/80">
            <span className="h-px flex-1 bg-rose-300/40" />
            <Heart className="h-3.5 w-3.5 fill-rose-300 text-rose-300" />
            <span className="h-px flex-1 bg-rose-300/40" />
          </div>

          {/* Open Cotton-Paper Book Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
            className="relative mx-auto mt-8 grid overflow-hidden rounded-2xl border border-[#E5D7C6] bg-[#F6EFE3] text-left shadow-[0_25px_60px_rgba(0,0,0,0.45)] sm:grid-cols-2"
          >
            {/* Subtle paper grain & center spine crease */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/10 to-transparent sm:block"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 h-6 -translate-y-1/2 bg-gradient-to-b from-transparent via-black/10 to-transparent sm:hidden"
            />

            {/* Left Page: 1 or 2 Polaroid Photos */}
            <div className="flex items-center justify-center gap-3 p-5 sm:p-7">
              {website.photos.length >= 2 ? (
                <>
                  <motion.div
                    initial={{ opacity: 0, y: 14, rotate: -4 }}
                    whileInView={{ opacity: 1, y: 0, rotate: -2 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55, delay: 0.15 }}
                    className="w-1/2 rounded-md border border-[#E6DAC8] bg-white p-2 pb-5 shadow-md transition-transform hover:rotate-0"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={website.photos[0]}
                      alt={`${website.names.sender} and ${website.names.partner} memory 1`}
                      className="aspect-[3/4] w-full rounded-xs object-cover"
                    />
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 14, rotate: 3 }}
                    whileInView={{ opacity: 1, y: 0, rotate: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.55, delay: 0.3 }}
                    className="w-1/2 rounded-md border border-[#E6DAC8] bg-white p-2 pb-5 shadow-md transition-transform hover:rotate-0"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={website.photos[1]}
                      alt={`${website.names.sender} and ${website.names.partner} memory 2`}
                      className="aspect-[3/4] w-full rounded-xs object-cover"
                    />
                  </motion.div>
                </>
              ) : (
                <motion.div
                  initial={{ opacity: 0, y: 14, rotate: -3 }}
                  whileInView={{ opacity: 1, y: 0, rotate: -1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.55, delay: 0.15 }}
                  className="w-48 rounded-md border border-[#E6DAC8] bg-white p-2.5 pb-6 shadow-md transition-transform hover:rotate-0 sm:w-56"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={coverPhoto}
                    alt={`${website.names.sender} and ${website.names.partner}`}
                    className="aspect-[3/4] w-full rounded-xs object-cover"
                  />
                </motion.div>
              )}
            </div>

            {/* Right Page: Handwritten Crimson Script Note with Names */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.65, delay: 0.35 }}
              className="flex flex-col items-center justify-center p-6 text-center sm:p-8"
            >
              <p className="font-script text-xl text-[#9E1E2B]/85 sm:text-2xl">
                For {website.names.partner},
              </p>
              <p className="mt-2 font-script text-2xl leading-relaxed text-[#9E1E2B] sm:text-3xl">
                {website.extraData?.proposalNote?.trim() ||
                  (website.message.trim().length > 90
                    ? `${website.message.trim().slice(0, 88).trimEnd()}…`
                    : website.message.trim()) ||
                  "My favourite part of that day was you."}
              </p>
              <motion.svg
                animate={{ scale: [1, 1.16, 1] }}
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
            </motion.div>
          </motion.div>

          {/* LoveLink Branding + Download High-Res Keepsake Card Button */}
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
              disabled={downloadingBook}
              onClick={async () => {
                setDownloadingBook(true);
                try {
                  const noteText =
                    website.extraData?.proposalNote?.trim() ||
                    (website.message.trim().length > 90
                      ? `${website.message.trim().slice(0, 88).trimEnd()}…`
                      : website.message.trim()) ||
                    "My favourite part of that day was you.";
                  await downloadKeepsakeBookCard({
                    slug: website.slug,
                    partnerName: website.names.partner,
                    senderName: website.names.sender,
                    note: noteText,
                    photos:
                      website.photos.length > 0 ? website.photos : [coverPhoto],
                  });
                  setDownloadedBook(true);
                  setTimeout(() => setDownloadedBook(false), 2500);
                } finally {
                  setDownloadingBook(false);
                }
              }}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#FAF6F0]/25 bg-[#FAF6F0] px-6 py-2.5 text-xs font-bold text-[#4E1818] shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-60 sm:text-sm"
            >
              {downloadedBook ? (
                <>
                  <Check className="h-4 w-4 text-emerald-700" />
                  Keepsake Card Downloaded!
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  {downloadingBook
                    ? "Generating High-Res Card..."
                    : "Download Keepsake Card (PNG)"}
                </>
              )}
            </button>
          </div>
        </div>
      </motion.section>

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
