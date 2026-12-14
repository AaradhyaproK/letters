"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  Infinity as InfinityIcon,
  MessageCircleHeart,
  Pause,
  Play,
  Smile,
  Sparkles,
} from "lucide-react";
import {
  MemorySlideshow,
  PolaroidLoveNote,
  StoryStatsBar,
} from "@/components/surprise/StoryChrome";
import { downloadKeepsakeBookCard } from "@/lib/download-book-card";
import { WebsiteData } from "@/types/website";

const CHAPTER_MILESTONES = [
  {
    icon: Heart,
    title: "First Meet",
    subtitle: "A new beginning...",
  },
  {
    icon: MessageCircleHeart,
    title: "First Chat",
    subtitle: "A simple hello...",
  },
  {
    icon: Smile,
    title: "First Smile",
    subtitle: "A memory forever...",
  },
  {
    icon: InfinityIcon,
    title: "Forever Together",
    subtitle: "A beautiful journey... ♡",
  },
];

export function TimelineTemplate({
  website,
  nightMode = false,
}: {
  website: WebsiteData;
  nightMode?: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeCard, setActiveCard] = useState(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [isPlayingStory, setIsPlayingStory] = useState(false);
  const [downloadingCard, setDownloadingCard] = useState(false);
  const [downloadedCard, setDownloadedCard] = useState(false);

  const chapters = CHAPTER_MILESTONES.map((m, idx) => {
    const custom = website.extraData?.milestones?.[idx];
    return {
      icon: m.icon,
      title: custom?.title || m.title,
      subtitle: custom?.subtitle || m.subtitle,
    };
  });

  useEffect(() => {
    if (!isPlayingStory) return;
    const timer = setInterval(() => {
      setActiveChapter((prev) => {
        const next = prev + 1;
        if (next >= chapters.length) {
          setIsPlayingStory(false);
          import("canvas-confetti")
            .then((mod) =>
              mod.default({
                particleCount: 110,
                spread: 85,
                origin: { y: 0.55 },
                colors: ["#9E1E2B", "#F43F5E", "#FBBF24", "#FAF6F0"],
              })
            )
            .catch(() => {});
          return chapters.length - 1;
        }
        return next;
      });
    }, 2400);
    return () => clearInterval(timer);
  }, [isPlayingStory, chapters.length]);

  const scrollByCard = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.min(el.clientWidth * 0.8, 340);
    el.scrollBy({
      left: dir === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  const coverPhoto =
    website.photos[0] || "/images/dreamy-sunset-love-story.webp";

  return (
    <div className="space-y-8">
      {/* Luxury Editorial Hero + Interactive Chapter Journey */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative overflow-hidden rounded-[2rem] border shadow-2xl ${
          nightMode
            ? "border-rose-900/60 bg-[#2a1224]/95 text-rose-50"
            : "border-[#E8DAD0] bg-white/95 text-[#2A1118] shadow-[#4E1818]/10"
        }`}
      >
        {/* Top Romantic Storybook Banner */}
        <div className="relative h-60 w-full overflow-hidden sm:h-72">
          <motion.img
            src="/images/dreamy-sunset-love-story.webp"
            alt="Our love story sunset"
            animate={{ scale: [1, 1.04, 1] }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#240614] via-[#240614]/50 to-black/25" />

          {/* Floating Golden Sparkles */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            {[
              { left: "12%", top: "24%", delay: 0 },
              { left: "84%", top: "20%", delay: 0.9 },
              { left: "24%", top: "66%", delay: 1.5 },
              { left: "76%", top: "62%", delay: 0.4 },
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
              <BookOpen className="h-3.5 w-3.5 text-[#7A1830]" />
              Our Love Story
            </span>
            <span className="font-script text-xl text-amber-200 drop-shadow">
              And it all started here... ♡
            </span>
          </div>

          <div className="absolute inset-x-0 bottom-5 px-5 text-center text-[#FAF6F0] sm:px-8">
            <h2 className="font-serif text-3xl font-bold leading-tight drop-shadow sm:text-5xl">
              The Day Our Story Began
            </h2>
            <p className="mt-1.5 text-xs text-rose-100/85 sm:text-sm">
              {website.names.sender} &amp; {website.names.partner} — Chapter{" "}
              {activeChapter + 1} of {chapters.length}
            </p>
          </div>
        </div>

        {/* 2-Column Split: Interactive Chapters + Photo Slideshow */}
        <div className="p-5 sm:p-8">
          <div className="grid items-center gap-7 md:grid-cols-12">
            <div className="md:col-span-5">
              <div className="mb-4 flex items-center justify-between gap-2">
                <p className="text-xs font-bold uppercase tracking-widest text-[#7A1830]">
                  Tap Each Chapter
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (!isPlayingStory && activeChapter >= chapters.length - 1) {
                      setActiveChapter(0);
                    }
                    setIsPlayingStory((v) => !v);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#4E1818] px-3.5 py-1.5 text-[11px] font-bold text-[#FAF6F0] shadow-sm transition-transform hover:scale-[1.03]"
                >
                  {isPlayingStory ? (
                    <>
                      <Pause className="h-3 w-3" />
                      Pause Story
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3 fill-current" />
                      Play Story
                    </>
                  )}
                </button>
              </div>

              <div className="relative space-y-3.5">
                <div
                  aria-hidden="true"
                  className="absolute bottom-5 left-5 top-5 w-px bg-[#DFCFC3]"
                />
                {chapters.map((m, idx) => {
                  const Icon = m.icon;
                  const isActive = idx === activeChapter;
                  const isUnlocked = idx <= activeChapter;

                  return (
                    <motion.button
                      key={m.title + idx}
                      type="button"
                      whileHover={{ x: 3 }}
                      onClick={() => {
                        setIsPlayingStory(false);
                        setActiveChapter(idx);
                      }}
                      className={`relative flex w-full items-center gap-3.5 rounded-2xl border p-2.5 text-left transition-all ${
                        isActive
                          ? nightMode
                            ? "border-amber-300/60 bg-[#3a1630] shadow-md"
                            : "border-[#7A1830]/40 bg-[#FAF6F0] shadow-md"
                          : "border-transparent hover:bg-[#FAF6F0]/50"
                      }`}
                    >
                      <span
                        className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border shadow-sm transition-colors ${
                          isActive
                            ? "border-[#7A1830] bg-[#7A1830] text-[#FAF6F0]"
                            : isUnlocked
                              ? "border-[#DFCFC3] bg-[#F5EFE6] text-[#7A1830]"
                              : "border-[#E5D7C6] bg-white text-[#4E1818]/40"
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold">{m.title}</h3>
                        <p
                          className={`text-xs ${
                            nightMode
                              ? "text-rose-200/75"
                              : "text-[#2A1118]/70"
                          }`}
                        >
                          {m.subtitle}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {website.photos.length > 0 && (
                <a
                  href="#memory-strip"
                  className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-romantic px-5 py-2.5 text-xs font-bold text-[#FAF6F0] shadow-lg shadow-[#4E1818]/25 transition-transform hover:scale-[1.03]"
                >
                  Explore All Memories
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>

            <div className="md:col-span-7">
              <MemorySlideshow
                photos={website.photos}
                partnerName={website.names.partner}
              />
            </div>
          </div>
        </div>
      </motion.section>

      {/* Open-Book Love Story Letter & Keepsake Spread */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        className="relative overflow-hidden rounded-[2rem] bg-[#3B0C16] px-5 py-10 text-center text-[#FAF6F0] shadow-2xl sm:px-10 sm:py-14"
      >
        {/* Luxury Velvet & Candlelight Letter Flat-Lay Backdrop */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/editorial/birthday-keepsake-card.webp"
          alt="Love story letter stationery backdrop"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2B0710]/80 via-[#3D0D18]/70 to-[#24050C]/90"
        />

        <div className="relative z-10 mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-amber-200">
            <Sparkles className="h-3.5 w-3.5" />
            Our Story Letter
          </span>
          <h3 className="mt-2 font-serif text-3xl font-semibold leading-tight text-[#FAF6F0] sm:text-5xl">
            Every chapter led me{" "}
            <span className="italic font-normal">straight to you.</span>
          </h3>

          {/* Open Cotton-Paper Keepsake Book */}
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
                      alt={`${website.names.sender} and ${website.names.partner} memory 1`}
                      className="aspect-[3/4] w-full rounded-xs object-cover"
                    />
                  </div>
                  <div className="w-1/2 rotate-1 rounded-md border border-[#E6DAC8] bg-white p-2 pb-5 shadow-md transition-transform hover:rotate-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={website.photos[1]}
                      alt={`${website.names.sender} and ${website.names.partner} memory 2`}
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

            {/* Right Page: Handwritten Crimson Script Story Letter + Names */}
            <div className="flex flex-col items-center justify-center p-6 text-center sm:p-8">
              <p className="font-script text-xl text-[#9E1E2B]/85 sm:text-2xl">
                For {website.names.partner},
              </p>
              <p className="mt-2 font-script text-2xl leading-relaxed text-[#9E1E2B] sm:text-3xl">
                {website.message.trim().length > 105
                  ? `${website.message.trim().slice(0, 102).trimEnd()}…`
                  : website.message.trim() ||
                    "From our first hello to every tomorrow, my favourite place is with you."}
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
                    website.message.trim().length > 105
                      ? `${website.message.trim().slice(0, 102).trimEnd()}…`
                      : website.message.trim() ||
                        "From our first hello to every tomorrow, my favourite place is with you.";
                  await downloadKeepsakeBookCard({
                    slug: website.slug,
                    partnerName: website.names.partner,
                    senderName: website.names.sender,
                    note: noteText,
                    photos:
                      website.photos.length > 0
                        ? website.photos
                        : [coverPhoto],
                    headingTop: "Our Love Story",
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
                  Story Keepsake Card Downloaded!
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  {downloadingCard
                    ? "Generating Story Card..."
                    : "Download Love Story Card (PNG)"}
                </>
              )}
            </button>
          </div>
        </div>
      </motion.section>

      {/* Horizontal Scrollable Memory Cards */}
      {website.photos.length > 0 && (
        <section
          id="memory-strip"
          className={`rounded-[2rem] border p-5 shadow-xl sm:p-7 ${
            nightMode
              ? "border-rose-900/60 bg-[#2a1224]/90 text-rose-50"
              : "border-[#E8DAD0] bg-white/95 text-[#2A1118] shadow-[#4E1818]/5"
          }`}
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-[#7A1830]">
                Swipe Horizontally
              </p>
              <h2 className="font-serif text-xl font-bold sm:text-2xl">
                Our Memory Lane ({website.photos.length})
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByCard("left")}
                aria-label="Scroll memories left"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DFCFC3] bg-[#FAF6F0] text-[#4E1818] hover:bg-[#F1E6DB]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCard("right")}
                aria-label="Scroll memories right"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DFCFC3] bg-[#FAF6F0] text-[#4E1818] hover:bg-[#F1E6DB]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div
            ref={scrollRef}
            onScroll={() => {
              const el = scrollRef.current;
              if (!el) return;
              const idx = Math.round(el.scrollLeft / 280);
              setActiveCard(idx);
            }}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3 pt-1 [scrollbar-color:#fda4af_transparent] [scrollbar-width:thin]"
          >
            {website.photos.map((photo, idx) => (
              <motion.article
                key={photo + idx}
                whileHover={{ y: -4 }}
                className={`w-[260px] shrink-0 snap-start rounded-2xl border p-3 shadow-md sm:w-[290px] ${
                  nightMode
                    ? "border-rose-800/70 bg-[#35172e]"
                    : "border-[#E5D7C6] bg-[#FAF6F0]"
                }`}
              >
                <div className="flex items-center justify-between pb-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#7A1830]">
                    <Heart className="h-3 w-3 fill-[#7A1830]" />
                    Memory #{idx + 1}
                  </span>
                  {idx === activeCard && (
                    <span className="h-1.5 w-1.5 rounded-full bg-[#7A1830]" />
                  )}
                </div>
                <div className="overflow-hidden rounded-xl bg-[#EDE3D5]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo}
                    alt={`Memory ${idx + 1}`}
                    loading={idx < 3 ? "eager" : "lazy"}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              </motion.article>
            ))}
          </div>
        </section>
      )}

      <StoryStatsBar website={website} nightMode={nightMode} />
      <PolaroidLoveNote website={website} nightMode={nightMode} />
    </div>
  );
}
