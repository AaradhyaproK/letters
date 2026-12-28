"use client";

import Link from "next/link";
import { Cinzel, Great_Vibes } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  Download,
  Heart,
  Infinity as InfinityIcon,
  MessageCircleHeart,
  Pause,
  Play,
  RotateCcw,
  Smile,
  Sparkles,
} from "lucide-react";
import { VoiceNoteCard } from "@/components/surprise/VoiceNoteCard";
import { downloadKeepsakeBookCard } from "@/lib/download-book-card";
import { BASE_PRICE } from "@/lib/pricing";
import type { GatewayEditSection } from "@/components/surprise/templates/RoyalGatewayTemplate";
import { WebsiteData } from "@/types/website";

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const CHAPTER_MILESTONES = [
  {
    icon: Heart,
    title: "First Meet",
    subtitle: "The moment two worlds quietly collided...",
    tag: "Chapter I",
  },
  {
    icon: MessageCircleHeart,
    title: "First Chat",
    subtitle: "A simple hello that turned into 2 AM conversations...",
    tag: "Chapter II",
  },
  {
    icon: Smile,
    title: "First Smile",
    subtitle: "The laugh I fell in love with forever...",
    tag: "Chapter III",
  },
  {
    icon: InfinityIcon,
    title: "Forever Together",
    subtitle: "Every tomorrow still begins with you ♡",
    tag: "Chapter IV",
  },
];

const BOKEH_ORBS = [
  { left: "10%", top: "18%", size: 8, delay: 0, dur: 4.4 },
  { left: "24%", top: "68%", size: 6, delay: 1.1, dur: 5.2 },
  { left: "38%", top: "14%", size: 10, delay: 0.6, dur: 4.8 },
  { left: "58%", top: "24%", size: 7, delay: 1.7, dur: 4.2 },
  { left: "74%", top: "16%", size: 9, delay: 0.3, dur: 5.0 },
  { left: "86%", top: "60%", size: 8, delay: 1.4, dur: 4.6 },
  { left: "16%", top: "44%", size: 5, delay: 2.0, dur: 4.9 },
  { left: "82%", top: "38%", size: 6, delay: 0.8, dur: 5.3 },
];

const RISING_LANTERNS = [
  { left: "14%", delay: 0, dur: 11 },
  { left: "32%", delay: 2.4, dur: 12.5 },
  { left: "54%", delay: 1.2, dur: 10.5 },
  { left: "72%", delay: 3.1, dur: 13 },
  { left: "88%", delay: 0.7, dur: 11.8 },
];

interface TimelineTemplateProps {
  website: WebsiteData;
  nightMode?: boolean;
  isDemo?: boolean;
  previewMode?: boolean;
  initialOpened?: boolean;
  slug?: string;
  onEditSection?: (section: GatewayEditSection) => void;
}

export function TimelineTemplate({
  website,
  isDemo = false,
  previewMode = false,
  initialOpened = false,
  slug = "demo-timeline",
  onEditSection,
}: TimelineTemplateProps) {
  const contentRef = useRef<HTMLDivElement | null>(null);

  const [isOpened, setIsOpened] = useState(initialOpened);
  const [doorSwing, setDoorSwing] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [isPlayingStory, setIsPlayingStory] = useState(false);
  const [downloadingCard, setDownloadingCard] = useState(false);
  const [downloadedCard, setDownloadedCard] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");

  const chapters = CHAPTER_MILESTONES.map((m, idx) => {
    const custom = website.extraData?.milestones?.[idx];
    return {
      icon: m.icon,
      tag: m.tag,
      title: custom?.title || m.title,
      subtitle: custom?.subtitle || m.subtitle,
    };
  });

  useEffect(() => {
    const targetUrl = `https://www.lovelink.in/s/${slug}`;
    QRCode.toDataURL(targetUrl, {
      width: 220,
      margin: 1,
      color: { dark: "#2A0912", light: "#FAF6F0" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [slug]);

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
                particleCount: 130,
                spread: 90,
                origin: { y: 0.55 },
                colors: ["#F7DDA1", "#F43F5E", "#FB7185", "#FAF6F0"],
              })
            )
            .catch(() => {});
          return chapters.length - 1;
        }
        return next;
      });
    }, 2600);
    return () => clearInterval(timer);
  }, [isPlayingStory, chapters.length]);

  const handleOpenDoors = async () => {
    if (doorSwing || isOpened) return;
    setDoorSwing(true);
    try {
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 110,
        spread: 85,
        origin: { y: 0.55 },
        colors: ["#F7DDA1", "#FB7185", "#9E1E2B", "#FAF6F0"],
      });
    } catch {
      // ignore
    }
    setTimeout(() => {
      setIsOpened(true);
    }, 950);
  };

  const handleReplayDoors = () => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    setDoorSwing(false);
    setIsOpened(false);
    setActiveChapter(0);
    setIsPlayingStory(false);
  };

  const coverPhoto =
    website.photos[0] || "/images/timeline/timeline-hero-desktop.webp";

  const daysTogether = (() => {
    if (!website.specialDate) return "∞";
    const parsed = new Date(website.specialDate.split("|")[0]);
    if (Number.isNaN(parsed.getTime())) return "∞";
    const diff = Math.max(
      1,
      Math.round((Date.now() - parsed.getTime()) / 86400000)
    );
    return diff.toLocaleString("en-IN");
  })();

  return (
    <div className="relative min-h-screen bg-[#12070B] text-[#FAF6F0]">
      {/* 1. GOLDEN-HOUR PROMENADE HERO + 3D VELVET STORYBOOK DOORS */}
      <header className="relative min-h-screen w-full overflow-hidden bg-[#12070B]">
        {/* Hero Background (Desktop 16:9 + Mobile 9:16) */}
        <motion.div
          animate={{ scale: doorSwing || isOpened ? 1 : 1.07 }}
          transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <picture>
            <source
              media="(max-width: 767px)"
              srcSet="/images/timeline/timeline-hero-mobile.webp"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/timeline/timeline-hero-desktop.webp"
              alt="Golden-hour romantic promenade with glowing lanterns"
              className="h-full w-full object-cover object-center"
            />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-b from-[#12070B]/55 via-[#12070B]/10 to-[#12070B]" />
        </motion.div>

        {/* Animated Bokeh Sparkles & Rising Sky Lanterns */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {BOKEH_ORBS.map((orb, idx) => (
            <motion.span
              key={`bokeh-${idx}`}
              animate={{ opacity: [0.2, 0.9, 0.2], scale: [0.85, 1.35, 0.85] }}
              transition={{
                duration: orb.dur,
                repeat: Infinity,
                delay: orb.delay,
                ease: "easeInOut",
              }}
              style={{
                left: orb.left,
                top: orb.top,
                width: orb.size,
                height: orb.size,
              }}
              className="absolute rounded-full bg-[#FFE8B3] shadow-[0_0_16px_rgba(247,221,161,0.9)]"
            />
          ))}

          {RISING_LANTERNS.map((lantern, idx) => (
            <motion.div
              key={`tl-lantern-${idx}`}
              animate={{
                y: [60, -240],
                x: [0, idx % 2 === 0 ? 14 : -14, 0],
                opacity: [0, 0.85, 0],
              }}
              transition={{
                duration: lantern.dur,
                repeat: Infinity,
                delay: lantern.delay,
                ease: "easeInOut",
              }}
              style={{ left: lantern.left, bottom: "14%" }}
              className="absolute"
            >
              <span className="block h-4 w-3 rounded-t-full rounded-b-sm bg-gradient-to-b from-[#FFF3CC] via-[#F59E0B] to-[#D97706] shadow-[0_0_14px_rgba(251,191,36,0.8)]" />
            </motion.div>
          ))}
        </div>

        {/* Hero Typography (Once Doors Open) */}
        {isOpened && (
          <div
            onClick={onEditSection ? () => onEditSection("names") : undefined}
            className={`relative z-10 flex min-h-screen flex-col items-center justify-between px-4 pb-12 pt-16 text-center sm:pt-20 ${
              onEditSection ? "cursor-pointer" : ""
            }`}
          >
            {onEditSection && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditSection("names");
                }}
                className="absolute right-4 top-4 z-30 rounded-full border border-[#F7DDA1]/60 bg-[#1B0A10]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F7DDA1] shadow-md backdrop-blur-md transition hover:scale-105"
              >
                ✎ Edit Names &amp; Date
              </button>
            )}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="max-w-3xl"
            >
              <span
                className={`inline-flex items-center gap-2 rounded-full border border-[#F7DDA1]/50 bg-[#1A080E]/75 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.3em] text-[#F7DDA1] shadow-lg backdrop-blur-md sm:text-xs ${cinzel.className}`}
              >
                <BookOpen className="h-3.5 w-3.5 text-[#FDA4AF]" />
                Our Love Story • Chapter by Chapter
              </span>

              <h1
                className={`mt-5 text-5xl font-normal leading-tight text-[#FFF8EE] drop-shadow-[0_6px_28px_rgba(18,7,11,0.95)] sm:text-7xl md:text-8xl ${greatVibes.className}`}
              >
                {website.names.sender}{" "}
                <span className="text-[#F7DDA1]">&amp;</span>{" "}
                {website.names.partner}
              </h1>

              <p
                className={`mt-3 text-xs font-semibold uppercase tracking-[0.26em] text-[#FDE68A] drop-shadow sm:text-sm ${cinzel.className}`}
              >
                Every Moment That Brought Us Here
              </p>
            </motion.div>

            <motion.button
              type="button"
              onClick={() =>
                contentRef.current?.scrollIntoView({ behavior: "smooth" })
              }
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="inline-flex items-center gap-2 rounded-full border border-[#F7DDA1]/50 bg-[#1A080E]/85 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-[#F7DDA1] shadow-xl backdrop-blur-md transition hover:border-[#FDA4AF] hover:text-white"
            >
              Read Our Story
              <ChevronDown className="h-4 w-4 text-[#FDA4AF]" />
            </motion.button>
          </div>
        )}

        {/* 3D Swinging Burgundy-Velvet & Gold Storybook Doors */}
        <AnimatePresence>
          {!isOpened && (
            <motion.div
              key="timeline-storybook-doors"
              initial={{ opacity: 1 }}
              animate={{
                scale: doorSwing ? 1.1 : 1,
                opacity: doorSwing ? 0 : 1,
              }}
              exit={{ opacity: 0 }}
              transition={{
                scale: { duration: 1.0, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.45, delay: doorSwing ? 0.55 : 0 },
              }}
              className="fixed inset-0 z-40 flex h-screen w-full items-center justify-center overflow-hidden"
              style={{ perspective: "1600px" }}
            >
              {/* Left Door */}
              <motion.div
                animate={{
                  rotateY: doorSwing ? -108 : 0,
                  opacity: doorSwing ? 0.15 : 1,
                }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  transformOrigin: "left center",
                  transformStyle: "preserve-3d",
                }}
                className="relative h-screen w-1/2 overflow-hidden"
              >
                <div
                  className="h-full w-[200%] bg-cover bg-center sm:hidden"
                  style={{
                    backgroundImage:
                      "url('/images/timeline/timeline-gate-mobile.webp')",
                  }}
                />
                <div
                  className="hidden h-full w-[200%] bg-cover bg-center sm:block"
                  style={{
                    backgroundImage:
                      "url('/images/timeline/timeline-gate-desktop.webp')",
                  }}
                />
              </motion.div>

              {/* Right Door */}
              <motion.div
                animate={{
                  rotateY: doorSwing ? 108 : 0,
                  opacity: doorSwing ? 0.15 : 1,
                }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  transformOrigin: "right center",
                  transformStyle: "preserve-3d",
                }}
                className="relative h-screen w-1/2 overflow-hidden"
              >
                <div
                  className="h-full w-[200%] -translate-x-1/2 bg-cover bg-center sm:hidden"
                  style={{
                    backgroundImage:
                      "url('/images/timeline/timeline-gate-mobile.webp')",
                  }}
                />
                <div
                  className="hidden h-full w-[200%] -translate-x-1/2 bg-cover bg-center sm:block"
                  style={{
                    backgroundImage:
                      "url('/images/timeline/timeline-gate-desktop.webp')",
                  }}
                />
              </motion.div>

              {/* Center Velvet & Gold Crest Overlay */}
              {!doorSwing && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="pointer-events-auto absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center"
                >
                  <div className="max-w-md rounded-3xl bg-[#12070B]/55 px-6 py-7 backdrop-blur-[2px]">
                    <p
                      className={`text-[11px] font-bold uppercase tracking-[0.32em] text-[#FDE68A] ${cinzel.className}`}
                    >
                      Our Love Story
                    </p>
                    <h2
                      className={`mt-3 text-5xl font-normal leading-tight text-[#FFF8EE] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)] sm:text-6xl ${greatVibes.className}`}
                    >
                      {website.names.sender}
                      <span className="mx-2 text-[#F7DDA1]">&amp;</span>
                      {website.names.partner}
                    </h2>
                    <p className="mt-2 text-xs font-medium tracking-widest text-rose-100/90">
                      Every chapter led me straight to you
                    </p>

                    <button
                      type="button"
                      onClick={handleOpenDoors}
                      className={`mt-6 inline-flex items-center gap-2.5 rounded-full border border-[#FFF3CC] bg-gradient-to-r from-[#C89238] via-[#F7DDA1] to-[#D49B42] px-7 py-3.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#2A0912] shadow-[0_0_30px_rgba(247,221,161,0.45)] transition hover:scale-105 active:scale-95 ${cinzel.className}`}
                    >
                      <Sparkles className="h-4 w-4" />
                      Open Our Story
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 2. STICKY FAIRY-LIGHT STORY CANVAS */}
      {isOpened && (
        <div ref={contentRef} className="relative">
          {/* Sticky Background Canvas */}
          <div
            aria-hidden="true"
            className="pointer-events-none sticky top-0 z-0 h-screen w-full overflow-hidden bg-[#12070B]"
          >
            <div
              className="hidden h-full w-full bg-cover bg-center opacity-90 sm:block"
              style={{
                backgroundImage:
                  "url('/images/timeline/timeline-bg-sticky.webp')",
              }}
            />
            <div
              className="h-full w-full bg-cover bg-center opacity-90 sm:hidden"
              style={{
                backgroundImage:
                  "url('/images/timeline/timeline-bg-sticky-mobile.webp')",
              }}
            />
            <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#12070B] to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#12070B] to-transparent" />
          </div>

          <main className="relative z-10 -mt-[100vh] w-full space-y-20 py-14 sm:space-y-28 sm:py-20">
            {/* Voice Note Card */}
            {(website.extraData?.voiceNoteUrl ||
              previewMode ||
              slug.startsWith("demo-")) && (
              <div
                onClick={onEditSection ? () => onEditSection("voice") : undefined}
                className={`mx-auto max-w-2xl px-4 ${
                  onEditSection ? "relative cursor-pointer" : ""
                }`}
              >
                {onEditSection && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditSection("voice");
                    }}
                    className="mb-2 inline-flex items-center gap-1 rounded-full border border-[#F7DDA1]/60 bg-[#1B0A10]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F7DDA1] shadow-md"
                  >
                    ✎ Edit Voice Note
                  </button>
                )}
                <VoiceNoteCard
                  url={
                    website.extraData?.voiceNoteUrl || "/audio/sampleaudio.mp3"
                  }
                  senderName={website.names.sender}
                  partnerName={website.names.partner}
                  nightMode
                  isDemo={!website.extraData?.voiceNoteUrl}
                />
              </div>
            )}

            {/* FULL-BLEED HANGING FAIRY-LIGHT ROPE OF MEMORIES (No Outer Box) */}
            <section className="relative w-full overflow-hidden py-4">
              <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-4 px-5 sm:px-10">
                <div>
                  <p
                    className={`text-[10px] font-bold uppercase tracking-[0.32em] text-[#F7DDA1] ${cinzel.className}`}
                  >
                    Memories On A String • Chapter {activeChapter + 1} of{" "}
                    {chapters.length}
                  </p>
                  <h2
                    className={`mt-1 text-4xl font-normal text-[#FFF8EE] drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)] sm:text-6xl ${greatVibes.className}`}
                  >
                    The Day Our Story Began
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {onEditSection && (
                    <button
                      type="button"
                      onClick={() => onEditSection("events")}
                      className="inline-flex items-center gap-1 rounded-full border border-[#F7DDA1]/60 bg-[#1B0A10]/90 px-3.5 py-2 text-[10px] font-bold uppercase tracking-wider text-[#F7DDA1] shadow-md"
                    >
                      ✎ Edit Chapters
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      if (
                        !isPlayingStory &&
                        activeChapter >= chapters.length - 1
                      ) {
                        setActiveChapter(0);
                      }
                      setIsPlayingStory((v) => !v);
                    }}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#C89238] via-[#F7DDA1] to-[#D49B42] px-5 py-2.5 text-xs font-extrabold text-[#2A0912] shadow-[0_0_24px_rgba(247,221,161,0.35)] transition hover:scale-105 active:scale-95"
                  >
                  {isPlayingStory ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      Pause Reel
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Play Story Reel
                    </>
                  )}
                  </button>
                </div>
              </div>

              {/* Edge-to-Edge Curved Golden Rope + Glowing Fairy Lights */}
              <div className="relative mt-6 w-full">
                <div className="relative h-14 w-full select-none">
                  <svg
                    viewBox="0 0 1440 70"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="h-full w-full overflow-visible"
                  >
                    <path
                      d="M -20 14 Q 360 66 720 22 T 1460 14"
                      fill="none"
                      stroke="url(#ropeGoldGradFull)"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <defs>
                      <linearGradient id="ropeGoldGradFull" x1="0" x2="1" y1="0" y2="0">
                        <stop offset="0%" stopColor="#9A6B2F" />
                        <stop offset="25%" stopColor="#F7DDA1" />
                        <stop offset="55%" stopColor="#FFE8B3" />
                        <stop offset="80%" stopColor="#D49B42" />
                        <stop offset="100%" stopColor="#9A6B2F" />
                      </linearGradient>
                    </defs>
                  </svg>

                  {[6, 16, 28, 40, 52, 64, 76, 88, 95].map((pct, i) => (
                    <motion.span
                      key={`bulb-full-${i}`}
                      animate={{
                        opacity: [0.45, 1, 0.45],
                        scale: [0.85, 1.25, 0.85],
                      }}
                      transition={{
                        duration: 2.2 + (i % 3) * 0.5,
                        repeat: Infinity,
                        delay: i * 0.25,
                        ease: "easeInOut",
                      }}
                      style={{
                        left: `${pct}%`,
                        top: `${i % 2 === 0 ? 52 : 34}%`,
                      }}
                      className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 rounded-full bg-[#FFF0C2] shadow-[0_0_16px_5px_rgba(247,221,161,0.85)]"
                    />
                  ))}
                </div>

                {/* Full-Screen Hanging Polaroid Memories Pinned Onto the Rope */}
                <div className="mx-auto -mt-5 grid max-w-7xl grid-cols-2 gap-4 px-4 sm:grid-cols-4 sm:gap-7 sm:px-10">
                  {chapters.map((m, idx) => {
                    const Icon = m.icon;
                    const isActive = idx === activeChapter;
                    const cardPhoto =
                      website.photos[idx % Math.max(1, website.photos.length)] ||
                      coverPhoto;
                    const tilt = idx % 2 === 0 ? -2.6 : 2.6;

                    return (
                      <motion.button
                        key={`rope-mem-${idx}`}
                        type="button"
                        onClick={() => {
                          setIsPlayingStory(false);
                          setActiveChapter(idx);
                        }}
                        animate={{
                          rotate: isActive ? 0 : [tilt - 1.2, tilt + 1.2, tilt - 1.2],
                          scale: isActive ? 1.07 : 0.96,
                          y: isActive ? -6 : idx % 2 === 0 ? 4 : 14,
                        }}
                        transition={
                          isActive
                            ? { duration: 0.35, ease: "easeOut" }
                            : {
                                duration: 4.5 + idx * 0.6,
                                repeat: Infinity,
                                ease: "easeInOut",
                              }
                        }
                        style={{ transformOrigin: "top center" }}
                        className="group relative flex flex-col items-center text-left focus:outline-none"
                      >
                        {/* Wooden Clothespin Clip */}
                        <span
                          aria-hidden="true"
                          className={`relative z-20 -mb-2.5 flex h-7 w-3.5 flex-col items-center justify-between rounded-sm border shadow-md transition-colors ${
                            isActive
                              ? "border-[#FFF3CC] bg-gradient-to-b from-[#F7DDA1] to-[#B77E22]"
                              : "border-[#D49B42]/70 bg-gradient-to-b from-[#D4A36A] to-[#8C5828]"
                          }`}
                        >
                          <span className="mt-2 h-px w-full bg-black/30" />
                        </span>

                        {/* Hanging Polaroid Memory Card */}
                        <div
                          className={`w-full rounded-xl border bg-[#FAF6F0] p-2.5 pb-4 text-[#2A1118] shadow-2xl transition-all duration-300 ${
                            isActive
                              ? "border-[#F7DDA1] ring-2 ring-[#F7DDA1]/90 shadow-[0_24px_55px_rgba(247,221,161,0.38)]"
                              : "border-[#E6DAC8] opacity-90 hover:opacity-100"
                          }`}
                        >
                          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-[#2A0912]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={cardPhoto}
                              alt={m.title}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                            <span
                              className={`absolute left-2 top-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider shadow ${
                                isActive
                                  ? "bg-[#7A1830] text-[#F7DDA1]"
                                  : "bg-[#12070B]/75 text-[#FAF6F0]"
                              }`}
                            >
                              <Icon className="h-2.5 w-2.5" />
                              {m.tag}
                            </span>
                            {onEditSection && (
                              <span
                                role="button"
                                tabIndex={0}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onEditSection("gallery");
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.stopPropagation();
                                    onEditSection("gallery");
                                  }
                                }}
                                className="absolute bottom-2 right-2 z-20 rounded-full border border-[#F7DDA1]/75 bg-[#12070B]/90 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-[#F7DDA1] shadow-md transition hover:scale-105"
                              >
                                ✎ Change Photo
                              </span>
                            )}
                          </div>
                          <p
                            className={`mt-2.5 truncate text-center text-2xl font-normal leading-tight text-[#4E1818] ${greatVibes.className}`}
                          >
                            {m.title}
                          </p>
                          <p className="mt-0.5 line-clamp-2 text-center text-[11px] font-medium text-[#2A1118]/75">
                            {website.extraData?.photoNotes?.[idx] || m.subtitle}
                          </p>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* FLOATING OPEN-BOOK LOVE LETTER (Frameless — Directly On Starry Backdrop) */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="relative mx-auto max-w-4xl px-4 text-center"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F7DDA1]/35 bg-[#12070B]/75 px-4 py-1 text-[11px] font-bold uppercase tracking-widest text-[#F7DDA1] backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5" />
                Our Story Letter
              </span>
              <h3
                className={`mt-3 text-4xl font-normal text-[#FFF8EE] drop-shadow-[0_4px_18px_rgba(0,0,0,0.9)] sm:text-6xl ${greatVibes.className}`}
              >
                Every chapter led me straight to you
              </h3>

              {/* Open Cotton-Paper Keepsake Book */}
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 14 }}
                whileInView={{ opacity: 1, scale: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
                className="relative mx-auto mt-8 grid overflow-hidden rounded-2xl border border-[#E5D7C6] bg-[#F6EFE3] text-left shadow-[0_30px_80px_rgba(0,0,0,0.75)] sm:grid-cols-2"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/10 to-transparent sm:block"
                />

                {/* Left Page: 1 or 2 Polaroid Photos */}
                <div
                  onClick={
                    onEditSection ? () => onEditSection("gallery") : undefined
                  }
                  className={`relative flex items-center justify-center gap-3 p-5 sm:p-7 ${
                    onEditSection ? "cursor-pointer hover:bg-[#EFE5D6]/60" : ""
                  }`}
                >
                  {onEditSection && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditSection("gallery");
                      }}
                      className="absolute left-4 top-4 z-20 rounded-full border border-[#9E1E2B]/30 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#9E1E2B] shadow-sm transition hover:scale-105"
                    >
                      ✎ Change Photo
                    </button>
                  )}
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

                {/* Right Page: Handwritten Crimson Script Story Letter */}
                <div
                  onClick={
                    onEditSection ? () => onEditSection("message") : undefined
                  }
                  className={`flex flex-col items-center justify-center p-6 text-center sm:p-8 ${
                    onEditSection ? "cursor-pointer hover:bg-[#EFE5D6]/60" : ""
                  }`}
                >
                  {onEditSection && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditSection("message");
                      }}
                      className="mb-2 inline-flex items-center gap-1 rounded-full border border-[#9E1E2B]/30 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#9E1E2B] shadow-sm"
                    >
                      ✎ Edit Letter
                    </button>
                  )}
                  <p
                    className={`text-2xl text-[#9E1E2B]/85 ${greatVibes.className}`}
                  >
                    For {website.names.partner},
                  </p>
                  <p className="mt-2 font-serif text-lg leading-relaxed text-[#4E1818] sm:text-xl">
                    {(website.message || "").trim().length > 140
                      ? `${(website.message || "").trim().slice(0, 138).trimEnd()}…`
                      : (website.message || "").trim() ||
                        "From our first hello to every tomorrow, my favourite place is with you."}
                  </p>
                  <Heart className="mt-4 h-6 w-6 fill-[#9E1E2B]/20 text-[#9E1E2B]" />
                  <p
                    className={`mt-2 text-2xl text-[#9E1E2B] ${greatVibes.className}`}
                  >
                    — {website.names.sender}
                  </p>
                </div>
              </motion.div>

              <div className="mt-7 flex flex-col items-center gap-3">
                <button
                  type="button"
                  disabled={downloadingCard}
                  onClick={async () => {
                    setDownloadingCard(true);
                    try {
                      const rawMsg = (website.message || "").trim();
                      const noteText =
                        rawMsg.length > 105
                          ? `${rawMsg.slice(0, 102).trimEnd()}…`
                          : rawMsg ||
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
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F7DDA1] via-[#FFE8B3] to-[#D4AF37] px-6 py-2.5 text-xs font-extrabold text-[#2A0912] shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-60 sm:text-sm"
                >
                  {downloadedCard ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-800" />
                      Love Story Card Downloaded!
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      {downloadingCard
                        ? "Generating High-Res Card..."
                        : "Download Love Story Card (PNG)"}
                    </>
                  )}
                </button>
              </div>
            </motion.section>

            {/* OUT-OF-THE-BOX FLOATING STARLIGHT CONSTELLATION MILESTONES (No Box) */}
            <section className="relative mx-auto max-w-4xl px-4 py-4">
              <div className="relative grid grid-cols-3 items-center gap-3 text-center sm:gap-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[16%] right-[16%] top-12 -z-10 border-t border-dashed border-[#F7DDA1]/40"
                />
                {[
                  { value: daysTogether, label: "Days Together" },
                  { value: `${chapters.length}`, label: "Love Chapters" },
                  {
                    value: `${Math.max(1, website.photos.length)}`,
                    label: "Saved Memories",
                  },
                ].map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.12 }}
                    className="flex flex-col items-center"
                  >
                    <div className="flex h-24 w-24 flex-col items-center justify-center rounded-full border border-[#F7DDA1]/60 bg-[#1B0A10]/70 shadow-[0_0_32px_rgba(247,221,161,0.2)] backdrop-blur-md sm:h-28 sm:w-28">
                      <span
                        className={`text-2xl font-bold text-[#F7DDA1] sm:text-3xl ${cinzel.className}`}
                      >
                        {stat.value}
                      </span>
                    </div>
                    <span className="mt-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-rose-100/85">
                      {stat.label}
                    </span>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* VINTAGE 35MM CAMERA ROLL STRIPS — HORIZONTAL & VERTICAL ANIMATIONS */}
            {website.photos.length > 0 && (() => {
              const filmPhotos =
                website.photos.length >= 4
                  ? website.photos
                  : [
                      ...website.photos,
                      ...website.photos,
                      ...website.photos,
                    ].slice(0, 4);
              const marqueePhotos = [...filmPhotos, ...filmPhotos];

              return (
                <section id="memory-strip" className="w-full space-y-12 py-2">
                  <div className="mx-auto max-w-6xl px-5 text-center sm:px-10">
                    <p
                      className={`text-[10px] font-bold uppercase tracking-[0.32em] text-[#F7DDA1] ${cinzel.className}`}
                    >
                      35mm Vintage Camera Roll
                    </p>
                    <h3
                      className={`mt-1 text-4xl font-normal text-[#FFF8EE] drop-shadow sm:text-5xl ${greatVibes.className}`}
                    >
                      Captured on Celluloid ({website.photos.length} Frames)
                    </h3>
                    {onEditSection && (
                      <button
                        type="button"
                        onClick={() => onEditSection("gallery")}
                        className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-[#F7DDA1]/60 bg-[#1B0A10]/90 px-4 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#F7DDA1] shadow-md transition hover:scale-105"
                      >
                        ✎ Change Filmstrip Photos
                      </button>
                    )}
                  </div>

                  {/* 1. Horizontal Auto-Scrolling 35mm Filmstrip */}
                  <div className="relative w-full overflow-hidden border-y border-[#F7DDA1]/30 bg-[#0A0706] shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
                    {/* Top Sprocket Perforations */}
                    <div
                      aria-hidden="true"
                      className="h-5 w-full opacity-90"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(90deg, transparent 0 12px, #EFE5D3 12px 26px, transparent 26px 40px)",
                        backgroundSize: "40px 10px",
                        backgroundRepeat: "repeat-x",
                        backgroundPosition: "center",
                      }}
                    />

                    <div className="overflow-hidden py-2">
                      <motion.div
                        animate={{ x: ["0%", "-50%"] }}
                        transition={{
                          duration: 28,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                        className="flex w-max gap-4 px-2"
                      >
                        {marqueePhotos.map((photo, idx) => {
                          const realIdx = idx % filmPhotos.length;
                          return (
                            <div
                              key={`h-film-${idx}`}
                              className="w-60 shrink-0 rounded-sm border border-[#3A2B24] bg-[#140E0C] p-2 sm:w-72"
                            >
                              <div className="mb-1 flex items-center justify-between text-[9px] font-mono tracking-widest text-[#E5A952]">
                                <span>KODAK 400TX</span>
                                <span>0{realIdx + 1}A</span>
                              </div>
                              <div
                                onClick={
                                  onEditSection
                                    ? () => onEditSection("gallery")
                                    : undefined
                                }
                                className={`aspect-[4/3] w-full overflow-hidden rounded-[2px] border border-black bg-black ${
                                  onEditSection ? "cursor-pointer" : ""
                                }`}
                              >
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={photo}
                                  alt={`35mm film frame ${realIdx + 1}`}
                                  loading="lazy"
                                  className="h-full w-full object-cover sepia-[0.12] contrast-105"
                                />
                              </div>
                              <p className="mt-1.5 truncate text-center font-mono text-[10px] text-[#E6D7C6]/85">
                                {website.extraData?.photoNotes?.[realIdx] ||
                                  chapters[realIdx % chapters.length]?.title ||
                                  `Frame #${realIdx + 1}`}
                              </p>
                            </div>
                          );
                        })}
                      </motion.div>
                    </div>

                    {/* Bottom Sprocket Perforations */}
                    <div
                      aria-hidden="true"
                      className="h-5 w-full opacity-90"
                      style={{
                        backgroundImage:
                          "repeating-linear-gradient(90deg, transparent 0 12px, #EFE5D3 12px 26px, transparent 26px 40px)",
                        backgroundSize: "40px 10px",
                        backgroundRepeat: "repeat-x",
                        backgroundPosition: "center",
                      }}
                    />
                  </div>

                  {/* 2. Twin Vertical 35mm Camera Roll Filmstrips (Opposite Directions) */}
                  <div className="mx-auto grid max-w-4xl grid-cols-2 gap-4 px-4 sm:gap-8 sm:px-8">
                    {[0, 1].map((col) => (
                      <div
                        key={`v-strip-${col}`}
                        className="relative h-[430px] overflow-hidden rounded-xl border border-[#F7DDA1]/30 bg-[#0A0706] shadow-[0_24px_60px_rgba(0,0,0,0.8)] sm:h-[520px]"
                      >
                        {/* Left Sprocket Perforations */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 left-1 z-10 w-3 opacity-85"
                          style={{
                            backgroundImage:
                              "repeating-linear-gradient(180deg, transparent 0 10px, #EFE5D3 10px 22px, transparent 22px 34px)",
                          }}
                        />
                        {/* Right Sprocket Perforations */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-y-0 right-1 z-10 w-3 opacity-85"
                          style={{
                            backgroundImage:
                              "repeating-linear-gradient(180deg, transparent 0 10px, #EFE5D3 10px 22px, transparent 22px 34px)",
                          }}
                        />

                        {/* Top & Bottom Fade */}
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-12 bg-gradient-to-b from-[#0A0706] to-transparent"
                        />
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-12 bg-gradient-to-t from-[#0A0706] to-transparent"
                        />

                        <motion.div
                          animate={{
                            y: col === 0 ? ["0%", "-50%"] : ["-50%", "0%"],
                          }}
                          transition={{
                            duration: col === 0 ? 24 : 27,
                            repeat: Infinity,
                            ease: "linear",
                          }}
                          className="space-y-4 px-5 py-3 sm:px-6"
                        >
                          {(col === 0
                            ? marqueePhotos
                            : [...marqueePhotos].reverse()
                          ).map((photo, idx) => (
                            <div
                              key={`v-frame-${col}-${idx}`}
                              className="rounded-sm border border-[#3A2B24] bg-[#140E0C] p-1.5 shadow-md"
                            >
                              <div className="mb-1 flex items-center justify-between text-[8px] font-mono tracking-widest text-[#E5A952]">
                                <span>35MM</span>
                                <span>{col === 0 ? `▲ ${idx + 1}` : `▼ ${idx + 1}`}</span>
                              </div>
                              <div className="aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-black">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                  src={photo}
                                  alt={`Vertical film frame ${idx + 1}`}
                                  loading="lazy"
                                  className="h-full w-full object-cover sepia-[0.1] contrast-105"
                                />
                              </div>
                            </div>
                          ))}
                        </motion.div>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })()}

            {/* FLOATING CHAMPAGNE-VELVET QR KEEPSAKE CARD (No Outer Box) */}
            {(previewMode || slug.startsWith("demo-")) && (
              <section className="mx-auto max-w-xl px-4 text-center">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border border-[#F7DDA1]/40 bg-[#12070B]/80 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#F7DDA1] backdrop-blur-md ${cinzel.className}`}
                >
                  <Sparkles className="h-3 w-3 text-[#FDA4AF]" />
                  Included Free After Payment
                </span>
                <h3 className="mt-3 font-serif text-2xl font-bold text-[#FFF8EE] sm:text-3xl">
                  Your Love Story QR Keepsake Card
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-xs text-rose-100/80">
                  Download this themed printable QR card featuring your story
                  note and scannable link right after checkout.
                </p>

                <div className="relative mx-auto mt-7 w-full max-w-[280px] overflow-hidden rounded-3xl border border-[#F7DDA1]/60 bg-gradient-to-b from-[#3B0D18] via-[#26070F] to-[#12070B] p-6 text-center shadow-[0_28px_70px_rgba(0,0,0,0.75)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2.5 rounded-2xl border border-[#F7DDA1]/25"
                  />
                  <div className="relative z-10 flex flex-col items-center">
                    <p
                      className={`text-[10px] font-bold uppercase tracking-[0.22em] text-[#F7DDA1] ${cinzel.className}`}
                    >
                      LoveLink • Our Story
                    </p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-200/80">
                      For {website.names.partner} • From {website.names.sender}
                    </p>
                    <h4
                      className={`mt-2 text-3xl font-normal text-[#FFF8EE] ${greatVibes.className}`}
                    >
                      Forever Begins Here
                    </h4>

                    <div className="my-3 flex h-9 w-9 items-center justify-center rounded-full border border-[#F7DDA1]/45 bg-[#12070B]/75 text-[#F7DDA1]">
                      <Heart className="h-4 w-4 fill-[#FDA4AF]/30 text-[#FDA4AF]" />
                    </div>

                    <p className="line-clamp-3 font-serif text-xs italic leading-relaxed text-rose-100/85">
                      &ldquo;
                      {(website.message || "").trim().length > 76
                        ? `${(website.message || "").trim().slice(0, 74).trimEnd()}…`
                        : (website.message || "").trim()}
                      &rdquo;
                    </p>

                    <div className="mt-4 rounded-xl border border-[#F7DDA1]/60 bg-[#FAF6F0] p-2 shadow-lg">
                      {qrDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={qrDataUrl}
                          alt={`QR code for ${website.names.partner}`}
                          className="h-24 w-24"
                        />
                      ) : (
                        <div className="h-24 w-24 animate-pulse rounded bg-[#4E1818]/15" />
                      )}
                    </div>

                    <p className="mt-2.5 text-[10px] font-medium tracking-wider text-[#F7DDA1]/85">
                      Scan to replay our story
                    </p>
                    <p className="text-[10px] font-bold text-[#F7DDA1]">
                      lovelink.in
                    </p>
                  </div>
                </div>
              </section>
            )}
          </main>

          {/* Full-Bleed Starlit Lakeside Pier Finale Footer */}
          <footer className="relative z-10 flex min-h-[78vh] w-full flex-col items-center justify-start overflow-hidden bg-[#12070B] px-4 pt-16 text-center sm:min-h-screen sm:pt-24">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-cover bg-bottom"
              style={{
                backgroundImage: "url('/images/timeline/timeline-footer.webp')",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#12070B] via-[#12070B]/75 to-transparent"
            />
            <motion.div
              aria-hidden="true"
              animate={{ opacity: [0.2, 0.5, 0.2] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_68%,rgba(247,221,161,0.22),transparent_45%)] mix-blend-screen"
            />

            <div className="relative z-10 mx-auto max-w-xl">
              <p
                className={`text-[11px] font-bold uppercase tracking-[0.3em] text-[#F7DDA1] ${cinzel.className}`}
              >
                And Our Best Chapters Are Yet To Come
              </p>
              <h3
                className={`mt-2 text-4xl font-normal text-[#FFF8EE] drop-shadow-[0_4px_20px_rgba(18,7,11,0.95)] sm:text-6xl ${greatVibes.className}`}
              >
                {website.names.sender} &amp; {website.names.partner}
              </h3>

              <button
                type="button"
                onClick={handleReplayDoors}
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#F7DDA1]/55 bg-[#1B0A10]/85 px-5 py-2.5 text-xs font-bold text-[#F7DDA1] shadow-xl backdrop-blur-md transition hover:border-[#FDA4AF] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay Our Love Story
              </button>
              <p className="mt-4 text-xs text-rose-100/80 drop-shadow">
                Crafted with LoveLink •{" "}
                <Link
                  href="/create/timeline"
                  className="text-[#F7DDA1] hover:underline"
                >
                  Create your own love story site
                </Link>
              </p>
            </div>
          </footer>

          {(isDemo || previewMode) && (
            <Link
              href="/create/timeline"
              className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 rounded-full border border-[#F7DDA1]/70 bg-[#1B0A10]/95 px-4 py-2.5 text-xs font-bold text-[#FFF8EE] shadow-2xl backdrop-blur-md transition hover:scale-105"
            >
              Use this template{" "}
              <span className="text-[#F7DDA1]">₹{BASE_PRICE}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
