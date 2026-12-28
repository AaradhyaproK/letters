"use client";

import Link from "next/link";
import { Cinzel, Great_Vibes } from "next/font/google";
import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  Download,
  Flame,
  Heart,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  MemorySlideshow,
  StoryStatsBar,
} from "@/components/surprise/StoryChrome";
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

const BIRTHDAY_WISHES = [
  { id: "joy", label: "Endless Joy", sub: "Brightest days ahead" },
  { id: "love", label: "Deepest Love", sub: "Always cherished" },
  { id: "dreams", label: "Every Dream", sub: "Coming true for you" },
  { id: "laughs", label: "Midnight Laughs", sub: "Moments we treasure" },
  { id: "forever", label: "Our Forever", sub: "Hand in hand" },
];

const STAR_SPECKS = [
  { left: "8%", top: "14%", delay: 0, dur: 3.2 },
  { left: "18%", top: "28%", delay: 0.8, dur: 4.1 },
  { left: "32%", top: "12%", delay: 1.4, dur: 3.6 },
  { left: "48%", top: "22%", delay: 0.4, dur: 3.9 },
  { left: "65%", top: "15%", delay: 1.1, dur: 3.3 },
  { left: "78%", top: "26%", delay: 0.6, dur: 4.4 },
  { left: "89%", top: "18%", delay: 1.7, dur: 3.5 },
  { left: "14%", top: "48%", delay: 1.2, dur: 4.2 },
  { left: "84%", top: "52%", delay: 0.3, dur: 3.8 },
];

const FLOATING_LANTERNS = [
  { left: "10%", size: 16, delay: 0, dur: 11 },
  { left: "24%", size: 12, delay: 2.2, dur: 13 },
  { left: "42%", size: 18, delay: 1.1, dur: 10 },
  { left: "62%", size: 14, delay: 3.4, dur: 12.5 },
  { left: "78%", size: 16, delay: 0.7, dur: 11.5 },
  { left: "90%", size: 12, delay: 2.8, dur: 14 },
];

interface BirthdayTemplateProps {
  website: WebsiteData;
  nightMode?: boolean;
  isDemo?: boolean;
  previewMode?: boolean;
  initialOpened?: boolean;
  slug?: string;
  onEditSection?: (section: GatewayEditSection) => void;
}

export function BirthdayTemplate({
  website,
  isDemo = false,
  previewMode = false,
  initialOpened = false,
  slug = "demo-birthday",
  onEditSection,
}: BirthdayTemplateProps) {
  const wishes =
    website.extraData?.birthdayWishes &&
    website.extraData.birthdayWishes.length > 0
      ? website.extraData.birthdayWishes
      : BIRTHDAY_WISHES;

  const [isOpened, setIsOpened] = useState(initialOpened);
  const [doorSwing, setDoorSwing] = useState(false);
  const [litWishes, setLitWishes] = useState<boolean[]>(
    Array(wishes.length).fill(false)
  );
  const [candlesBlown, setCandlesBlown] = useState(false);
  const [downloadingCard, setDownloadingCard] = useState(false);
  const [downloadedCard, setDownloadedCard] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const targetUrl = `https://www.lovelink.in/s/${slug}`;
    QRCode.toDataURL(targetUrl, {
      width: 220,
      margin: 1,
      color: { dark: "#040B1A", light: "#FFF8E7" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [slug]);

  const litCount = litWishes.filter(Boolean).length;
  const allLit = litCount === wishes.length;
  const coverPhoto =
    website.photos[0] || "/images/birthday/aurora-cake-royal.webp";
  const ageLabel = website.extraData?.birthdayAge
    ? `${website.extraData.birthdayAge} `
    : "";

  const handleOpenDoors = async () => {
    if (doorSwing || isOpened) return;
    setDoorSwing(true);
    try {
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 110,
        spread: 85,
        origin: { y: 0.55 },
        colors: ["#34d399", "#2dd4bf", "#a855f7", "#f7dda1"],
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
  };

  const handleBlowCandles = async () => {
    const next = !candlesBlown;
    setCandlesBlown(next);
    if (next) {
      try {
        const confetti = (await import("canvas-confetti")).default;
        confetti({
          particleCount: 160,
          spread: 95,
          origin: { y: 0.45 },
          colors: ["#f7dda1", "#34d399", "#a855f7", "#f472b6"],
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
          particleCount: 180,
          spread: 105,
          origin: { y: 0.55 },
          colors: ["#34d399", "#2dd4bf", "#a855f7", "#facc15"],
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
    <div className="relative min-h-screen bg-[#040B1A] text-[#F8FAFC]">
      {/* 1. NORTHERN LIGHTS FULL-SCREEN HERO + 3D CELESTIAL AURORA DOORS */}
      <header className="relative min-h-screen w-full overflow-hidden bg-[#040B1A]">
        {/* Hero Background (Desktop 16:9 + Mobile 9:16) */}
        <motion.div
          animate={{ scale: doorSwing || isOpened ? 1 : 1.07 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <picture>
            <source
              media="(max-width: 767px)"
              srcSet="/images/birthday/aurora-hero-mobile.webp"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/birthday/aurora-hero-desktop.webp"
              alt="Northern Lights aurora borealis above a royal winter palace"
              className="h-full w-full object-cover object-center"
            />
          </picture>
          <div className="absolute inset-0 bg-gradient-to-b from-[#040B1A]/40 via-transparent to-[#040B1A]" />
        </motion.div>

        {/* Animated Flowing Aurora Borealis Ribbons */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <motion.div
            animate={{
              x: ["-10%", "8%", "-10%"],
              opacity: [0.28, 0.55, 0.28],
              scale: [1, 1.08, 1],
            }}
            transition={{ duration: 11, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-24 top-0 h-[55%] w-[130%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(52,211,153,0.34),rgba(45,212,191,0.16)_42%,transparent_72%)] blur-3xl"
          />
          <motion.div
            animate={{
              x: ["10%", "-12%", "10%"],
              opacity: [0.22, 0.48, 0.22],
            }}
            transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -right-24 top-10 h-[50%] w-[125%] rounded-full bg-[radial-gradient(ellipse_at_center,rgba(168,85,247,0.32),rgba(244,114,182,0.14)_45%,transparent_72%)] blur-3xl"
          />

          {/* Twinkling Starfield */}
          {STAR_SPECKS.map((star, idx) => (
            <motion.span
              key={`star-${idx}`}
              animate={{ opacity: [0.2, 1, 0.2], scale: [0.8, 1.25, 0.8] }}
              transition={{
                duration: star.dur,
                repeat: Infinity,
                delay: star.delay,
                ease: "easeInOut",
              }}
              style={{ left: star.left, top: star.top }}
              className="absolute text-xs text-[#F7DDA1]"
            >
              ✦
            </motion.span>
          ))}

          {/* Floating Golden Sky Lanterns */}
          {FLOATING_LANTERNS.map((lantern, idx) => (
            <motion.div
              key={`lantern-${idx}`}
              animate={{
                y: [80, -260],
                x: [0, idx % 2 === 0 ? 18 : -18, 0],
                opacity: [0, 0.9, 0],
              }}
              transition={{
                duration: lantern.dur,
                repeat: Infinity,
                delay: lantern.delay,
                ease: "easeInOut",
              }}
              style={{ left: lantern.left, bottom: "12%" }}
              className="absolute"
            >
              <span
                style={{ width: lantern.size, height: lantern.size * 1.25 }}
                className="block rounded-t-full rounded-b-md bg-gradient-to-b from-[#FFE8B3] via-[#F59E0B] to-[#D97706] shadow-[0_0_18px_rgba(251,191,36,0.85)]"
              />
            </motion.div>
          ))}
        </div>

        {/* Hero Calligraphy Content (Visible Once Opened) */}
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
                className="absolute right-4 top-4 z-30 rounded-full border border-[#F7DDA1]/60 bg-[#071A2F]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F7DDA1] shadow-md backdrop-blur-md transition hover:scale-105"
              >
                ✎ Edit Names &amp; Age
              </button>
            )}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="max-w-3xl"
            >
              <span
                className={`inline-flex items-center gap-2 rounded-full border border-[#F7DDA1]/45 bg-[#071A2F]/70 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.3em] text-[#F7DDA1] shadow-lg backdrop-blur-md sm:text-xs ${cinzel.className}`}
              >
                <Crown className="h-3.5 w-3.5 text-[#34D399]" />
                Under the Northern Lights
              </span>

              <h1
                className={`mt-5 text-5xl font-normal leading-tight text-[#FFF8E7] drop-shadow-[0_6px_28px_rgba(4,11,26,0.95)] sm:text-7xl md:text-8xl ${greatVibes.className}`}
              >
                Happy {ageLabel}Birthday,{" "}
                <span className="bg-gradient-to-r from-[#F7DDA1] via-[#34D399] to-[#F7DDA1] bg-clip-text text-transparent">
                  {website.names.partner}
                </span>
              </h1>

              <p
                className={`mt-3 text-xs font-semibold uppercase tracking-[0.26em] text-[#A7F3D0] sm:text-sm ${cinzel.className}`}
              >
                A Celestial Wish Crafted by {website.names.sender}
              </p>
            </motion.div>

            <motion.button
              type="button"
              onClick={() =>
                contentRef.current?.scrollIntoView({ behavior: "smooth" })
              }
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
              className="inline-flex items-center gap-2 rounded-full border border-[#F7DDA1]/45 bg-[#071A2F]/80 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.2em] text-[#F7DDA1] shadow-xl backdrop-blur-md transition hover:border-[#34D399] hover:text-white"
            >
              Scroll to Celebrate
              <ChevronDown className="h-4 w-4 text-[#34D399]" />
            </motion.button>
          </div>
        )}

        {/* 3D Swinging Celestial Aurora Doors Overlay */}
        <AnimatePresence>
          {!isOpened && (
            <motion.div
              key="aurora-birthday-doors"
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
              {/* Left Door Leaf */}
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
                      "url('/images/birthday/aurora-gate-mobile.webp')",
                  }}
                />
                <div
                  className="hidden h-full w-[200%] bg-cover bg-center sm:block"
                  style={{
                    backgroundImage:
                      "url('/images/birthday/aurora-gate-desktop.webp')",
                  }}
                />
              </motion.div>

              {/* Right Door Leaf */}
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
                      "url('/images/birthday/aurora-gate-mobile.webp')",
                  }}
                />
                <div
                  className="hidden h-full w-[200%] -translate-x-1/2 bg-cover bg-center sm:block"
                  style={{
                    backgroundImage:
                      "url('/images/birthday/aurora-gate-desktop.webp')",
                  }}
                />
              </motion.div>

              {/* Center Gold Typography & Tap-to-Open Crest */}
              {!doorSwing && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="pointer-events-auto absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center"
                >
                  <div className="max-w-md rounded-3xl bg-[#040B1A]/45 px-6 py-7 backdrop-blur-[2px]">
                    <p
                      className={`text-[11px] font-bold uppercase tracking-[0.32em] text-[#A7F3D0] ${cinzel.className}`}
                    >
                      A Royal Aurora Surprise
                    </p>
                    <h2
                      className={`mt-3 text-5xl font-normal leading-tight text-[#FFF8E7] drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)] sm:text-6xl ${greatVibes.className}`}
                    >
                      Happy {ageLabel}Birthday,
                      <span className="mt-1 block text-[#F7DDA1]">
                        {website.names.partner}
                      </span>
                    </h2>
                    <p className="mt-2 text-xs font-medium tracking-widest text-[#E2E8F0]/90">
                      Sealed with love by {website.names.sender}
                    </p>

                    <button
                      type="button"
                      onClick={handleOpenDoors}
                      className={`mt-6 inline-flex items-center gap-2.5 rounded-full border border-[#FFF3CC] bg-gradient-to-r from-[#C89238] via-[#F7DDA1] to-[#D49B42] px-7 py-3.5 text-xs font-extrabold uppercase tracking-[0.18em] text-[#071A2F] shadow-[0_0_30px_rgba(52,211,153,0.45)] transition hover:scale-105 active:scale-95 ${cinzel.className}`}
                    >
                      <Sparkles className="h-4 w-4" />
                      Open Birthday Surprise
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 2. STICKY AURORA CANVAS & CELEBRATION CONTENT */}
      {isOpened && (
        <div ref={contentRef} className="relative">
          {/* Sticky Aurora Borealis Background Canvas (Desktop 16:9 + Mobile 9:16) */}
          <div
            aria-hidden="true"
            className="pointer-events-none sticky top-0 z-0 h-screen w-full overflow-hidden bg-[#040B1A]"
          >
            <div
              className="hidden h-full w-full bg-cover bg-center opacity-90 sm:block"
              style={{
                backgroundImage:
                  "url('/images/birthday/aurora-bg-sticky.webp')",
              }}
            />
            <div
              className="h-full w-full bg-cover bg-center opacity-90 sm:hidden"
              style={{
                backgroundImage:
                  "url('/images/birthday/aurora-bg-sticky-mobile.webp')",
              }}
            />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(16,185,129,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_right,rgba(168,85,247,0.16),transparent_55%)]" />
            <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#040B1A] to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#040B1A] to-transparent" />
          </div>

          <main className="relative z-10 -mt-[100vh] mx-auto max-w-4xl space-y-10 px-4 py-12 sm:px-6 sm:py-16">
            {/* Voice Note Card */}
            {(website.extraData?.voiceNoteUrl ||
              previewMode ||
              slug.startsWith("demo-")) && (
              <div
                onClick={onEditSection ? () => onEditSection("voice") : undefined}
                className={onEditSection ? "relative cursor-pointer" : undefined}
              >
                {onEditSection && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEditSection("voice");
                    }}
                    className="absolute right-3 top-3 z-20 rounded-full border border-[#F7DDA1]/60 bg-[#071A2F]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F7DDA1] shadow-md"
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

            {/* Royal Candlelit Aurora Cake + Interactive Wish Lanterns */}
            <motion.section
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              className="relative overflow-hidden rounded-[2rem] border border-[#F7DDA1]/30 bg-[#07162B]/85 shadow-[0_28px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl"
            >
              <div className="relative h-72 w-full overflow-hidden sm:h-96">
                <motion.img
                  src="/images/birthday/aurora-cake-royal.webp"
                  alt="Royal candlelit birthday cake under the Northern Lights"
                  animate={{ scale: candlesBlown ? 1.06 : [1, 1.035, 1] }}
                  transition={
                    candlesBlown
                      ? { duration: 1.2, ease: "easeOut" }
                      : { duration: 14, repeat: Infinity, ease: "easeInOut" }
                  }
                  className={`h-full w-full object-cover transition-[filter] duration-1000 ${
                    candlesBlown
                      ? "brightness-75 contrast-110"
                      : "brightness-100"
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#07162B] via-[#07162B]/35 to-black/25" />

                {/* Interactive Candlelight Glow / Wish Sparkles */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                >
                  {!candlesBlown ? (
                    <motion.div
                      animate={{
                        opacity: [0.35, 0.78, 0.35],
                        scale: [0.95, 1.1, 0.95],
                      }}
                      transition={{
                        duration: 2.4,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }}
                      className="absolute left-1/2 top-[34%] h-28 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-300/30 blur-2xl"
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
                        initial={{ opacity: 0.95, y: 0, scale: 0.8 }}
                        animate={{ opacity: 0, y: -75, scale: 1.5 }}
                        transition={{
                          duration: 1.8,
                          delay: smoke.delay,
                          ease: "easeOut",
                        }}
                        style={{ left: smoke.left, top: "36%" }}
                        className="absolute text-base text-[#F7DDA1]"
                      >
                        ✨
                      </motion.span>
                    ))
                  )}
                </div>

                <div className="absolute inset-x-0 bottom-5 px-5 text-center sm:px-8">
                  <h2
                    className={`text-4xl font-normal text-[#FFF8E7] drop-shadow sm:text-5xl ${greatVibes.className}`}
                  >
                    {candlesBlown
                      ? "Wish Sent to the Aurora ✨"
                      : "Make a Midnight Wish..."}
                  </h2>
                  <div className="mt-3 flex justify-center">
                    <button
                      type="button"
                      onClick={handleBlowCandles}
                      className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold shadow-lg transition-transform hover:scale-105 active:scale-95 ${
                        candlesBlown
                          ? "border border-[#F7DDA1]/45 bg-[#040B1A]/70 text-[#F7DDA1] backdrop-blur-md"
                          : "bg-gradient-to-r from-[#F7DDA1] via-[#34D399] to-[#2DD4BF] text-[#040B1A]"
                      }`}
                    >
                      <Flame className="h-4 w-4" />
                      {candlesBlown
                        ? "Wish Made ✨ (Tap to Relight)"
                        : "Blow Out Candles & Make a Wish"}
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-9">
                <div className="grid items-center gap-7 md:grid-cols-12">
                  {/* Left: Northern Lights Wish Lanterns */}
                  <div className="relative overflow-hidden rounded-3xl border border-[#34D399]/30 bg-gradient-to-b from-[#082238] via-[#0A1931] to-[#1A103D] p-5 text-white shadow-xl md:col-span-5">
                    {onEditSection && (
                      <button
                        type="button"
                        onClick={() => onEditSection("events")}
                        className="mb-3 inline-flex items-center gap-1 rounded-full border border-[#F7DDA1]/50 bg-[#040B1A]/75 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F7DDA1]"
                      >
                        ✎ Edit Wishes
                      </button>
                    )}
                    <div className="text-center">
                      <p
                        className={`text-[11px] font-bold uppercase tracking-widest text-[#A7F3D0] ${cinzel.className}`}
                      >
                        Light {wishes.length} Aurora Lanterns ({litCount}/
                        {wishes.length})
                      </p>
                      <p className="mt-1 text-xs text-slate-300">
                        Tap each lantern to send a wish into the night sky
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
                                ? "border-[#F7DDA1]/70 bg-gradient-to-r from-[#34D399]/20 via-[#2DD4BF]/15 to-[#A855F7]/25 shadow-[0_0_20px_rgba(52,211,153,0.28)]"
                                : "border-white/15 bg-white/5 hover:bg-white/10"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <span
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-all ${
                                  isLit
                                    ? "bg-gradient-to-br from-[#F7DDA1] to-[#F59E0B] text-[#040B1A] shadow-[0_0_16px_rgba(251,191,36,0.8)]"
                                    : "bg-white/10 text-[#A7F3D0]"
                                }`}
                              >
                                {isLit ? (
                                  <Flame className="h-4 w-4" />
                                ) : (
                                  <Sparkles className="h-4 w-4" />
                                )}
                              </span>
                              <div>
                                <p className="text-xs font-bold tracking-wide text-white">
                                  {wish.label}
                                </p>
                                <p className="text-[11px] text-slate-300">
                                  {wish.sub}
                                </p>
                              </div>
                            </div>

                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs ${
                                isLit
                                  ? "bg-[#34D399] text-[#040B1A]"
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
                        className="mt-4 rounded-2xl border border-[#34D399]/50 bg-[#34D399]/20 px-3 py-2 text-center text-xs font-bold text-[#A7F3D0]"
                      >
                        All {wishes.length} Lanterns Lit — Happy Birthday,{" "}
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

            {/* Royal Keepsake Card Spread + PNG Download */}
            <motion.section
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              className="relative overflow-hidden rounded-[2rem] border border-[#F7DDA1]/30 bg-gradient-to-br from-[#071A2F] via-[#0B1433] to-[#1A103D] px-5 py-10 text-center text-[#FAF6F0] shadow-2xl sm:px-10 sm:py-14"
            >
              <div className="relative z-10 mx-auto max-w-3xl">
                <p
                  className={`text-xs font-bold uppercase tracking-[0.28em] text-[#34D399] ${cinzel.className}`}
                >
                  Happy {ageLabel}Birthday
                </p>
                <h3
                  className={`mt-2 text-4xl font-normal text-[#FFF8E7] sm:text-6xl ${greatVibes.className}`}
                >
                  A wish only you could hold
                </h3>

                {/* Open Cotton-Paper Keepsake Card */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 14 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.7, ease: "easeOut" }}
                  className="relative mx-auto mt-8 grid overflow-hidden rounded-2xl border border-[#E5D7C6] bg-[#F6EFE3] text-left shadow-[0_25px_60px_rgba(0,0,0,0.55)] sm:grid-cols-2"
                >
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

                  <div className="flex flex-col items-center justify-center p-6 text-center sm:p-8">
                    <p
                      className={`text-2xl text-[#0E4A5C] ${greatVibes.className}`}
                    >
                      For {website.names.partner},
                    </p>
                    <p className="mt-2 font-serif text-lg leading-relaxed text-[#14224C] sm:text-xl">
                      {(website.message || "").trim().length > 140
                        ? `${(website.message || "").trim().slice(0, 138).trimEnd()}…`
                        : (website.message || "").trim() ||
                          "Wishing you a year filled with love, laughter, and Northern Lights magic."}
                    </p>
                    <Heart className="mt-4 h-6 w-6 fill-[#0D9488]/20 text-[#0D9488]" />
                    <p
                      className={`mt-2 text-2xl text-[#0E4A5C] ${greatVibes.className}`}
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
                          rawMsg.length > 90
                            ? `${rawMsg.slice(0, 88).trimEnd()}…`
                            : rawMsg ||
                              "Wishing you endless happiness, love and magic.";
                        await downloadKeepsakeBookCard({
                          slug: website.slug,
                          partnerName: website.names.partner,
                          senderName: website.names.sender,
                          note: noteText,
                          photos:
                            website.photos.length > 0
                              ? website.photos
                              : [coverPhoto],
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
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F7DDA1] via-[#FFE8B3] to-[#D4AF37] px-6 py-2.5 text-xs font-extrabold text-[#040B1A] shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-60 sm:text-sm"
                  >
                    {downloadedCard ? (
                      <>
                        <Check className="h-4 w-4 text-emerald-800" />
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

            <StoryStatsBar website={website} nightMode />

            {/* Full Birthday Letter */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              onClick={onEditSection ? () => onEditSection("message") : undefined}
              className={`relative rounded-[2rem] border border-[#F7DDA1]/25 bg-[#07162B]/85 p-6 text-center shadow-2xl backdrop-blur-xl sm:p-10 ${
                onEditSection ? "cursor-pointer hover:border-[#F7DDA1]/55" : ""
              }`}
            >
              {onEditSection && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditSection("message");
                  }}
                  className="absolute right-4 top-4 rounded-full border border-[#F7DDA1]/60 bg-[#071A2F]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#F7DDA1] shadow-md"
                >
                  ✎ Edit Message
                </button>
              )}
              <p
                className={`text-xs font-bold uppercase tracking-[0.28em] text-[#A7F3D0] ${cinzel.className}`}
              >
                Heartfelt Birthday Letter
              </p>
              <p className="mx-auto mt-4 max-w-2xl whitespace-pre-line font-serif text-base leading-relaxed text-[#F8FAFC]/90 sm:text-lg">
                {website.message}
              </p>
              <p
                className={`mt-5 text-3xl text-[#F7DDA1] ${greatVibes.className}`}
              >
                With all my love, {website.names.sender}
              </p>
            </motion.section>

            {/* 3D Aurora Memory Strip */}
            {website.photos.length > 1 && (
              <section
                onClick={onEditSection ? () => onEditSection("gallery") : undefined}
                className={`rounded-[2rem] border border-[#F7DDA1]/25 bg-[#07162B]/85 p-5 shadow-xl backdrop-blur-xl ${
                  onEditSection ? "cursor-pointer hover:border-[#F7DDA1]/55" : ""
                }`}
              >
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-serif text-lg font-bold text-[#F7DDA1]">
                      Birthday Memories ({website.photos.length})
                    </h3>
                    {onEditSection && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onEditSection("gallery");
                        }}
                        className="rounded-full border border-[#F7DDA1]/50 bg-[#040B1A]/80 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#F7DDA1]"
                      >
                        ✎ Edit Photos
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => scrollByCard("left")}
                      aria-label="Scroll photos left"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F7DDA1]/35 bg-[#040B1A] text-[#F7DDA1]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollByCard("right")}
                      aria-label="Scroll photos right"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-[#F7DDA1]/35 bg-[#040B1A] text-[#F7DDA1]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={scrollRef}
                  className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
                >
                  {website.photos.map((photo, idx) => (
                    <div
                      key={photo + idx}
                      className="w-52 shrink-0 snap-start overflow-hidden rounded-2xl border border-[#F7DDA1]/35 bg-[#040B1A] p-1.5 shadow-lg transition-transform duration-300 hover:-translate-y-1 sm:w-60"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo}
                        alt={`Birthday memory ${idx + 1}`}
                        loading="lazy"
                        className="aspect-[4/3] w-full rounded-xl object-cover"
                      />
                      {website.extraData?.photoNotes?.[idx] && (
                        <p className="mt-1.5 truncate px-1 text-center text-xs text-[#E2E8F0]">
                          {website.extraData.photoNotes[idx]}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {(previewMode || slug.startsWith("demo-")) && (
              <section className="rounded-[2rem] border border-[#F7DDA1]/30 bg-[#07162B]/85 px-5 py-9 text-center shadow-2xl backdrop-blur-xl sm:px-10">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border border-[#34D399]/40 bg-[#040B1A]/70 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#A7F3D0] ${cinzel.className}`}
                >
                  <Sparkles className="h-3 w-3 text-[#F7DDA1]" />
                  Included Free After Payment
                </span>
                <h3 className="mt-3 font-serif text-2xl font-bold text-[#FFF8E7] sm:text-3xl">
                  Your Northern Lights QR Keepsake Card
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-xs text-slate-300">
                  After completing your order, download this themed printable QR
                  card featuring your birthday wish and scannable link.
                </p>

                {/* Single Luxury Northern Lights QR Card */}
                <div className="relative mx-auto mt-7 w-full max-w-[280px] overflow-hidden rounded-3xl border border-[#F7DDA1]/55 bg-gradient-to-b from-[#071E36] via-[#0B1638] to-[#1A103D] p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-2.5 rounded-2xl border border-[#F7DDA1]/25"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-10 left-1/2 h-32 w-48 -translate-x-1/2 rounded-full bg-[#34D399]/20 blur-2xl"
                  />
                  <div className="relative z-10 flex flex-col items-center">
                    <p
                      className={`text-[10px] font-bold uppercase tracking-[0.22em] text-[#A7F3D0] ${cinzel.className}`}
                    >
                      LoveLink • Northern Lights
                    </p>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#F7DDA1]/80">
                      For {website.names.partner} • From {website.names.sender}
                    </p>
                    <h4
                      className={`mt-2 text-3xl font-normal text-[#FFF8E7] ${greatVibes.className}`}
                    >
                      Happy {ageLabel}Birthday!
                    </h4>

                    <div className="my-3 flex h-9 w-9 items-center justify-center rounded-full border border-[#F7DDA1]/45 bg-[#040B1A]/75 text-[#F7DDA1]">
                      <Crown className="h-4 w-4 text-[#34D399]" />
                    </div>

                    <p className="line-clamp-3 font-serif text-xs italic leading-relaxed text-slate-200">
                      &ldquo;
                      {(website.message || "").trim().length > 76
                        ? `${(website.message || "").trim().slice(0, 74).trimEnd()}…`
                        : (website.message || "").trim()}
                      &rdquo;
                    </p>

                    <div className="mt-4 rounded-xl border border-[#F7DDA1]/60 bg-[#FFF8E7] p-2 shadow-lg">
                      {qrDataUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={qrDataUrl}
                          alt={`QR code for ${website.names.partner}`}
                          className="h-24 w-24"
                        />
                      ) : (
                        <div className="h-24 w-24 animate-pulse rounded bg-[#071A2F]/15" />
                      )}
                    </div>

                    <p className="mt-2.5 text-[10px] font-medium tracking-wider text-[#A7F3D0]">
                      Scan to open your aurora wish
                    </p>
                    <p className="text-[10px] font-bold text-[#F7DDA1]">
                      lovelink.in
                    </p>
                  </div>
                </div>
              </section>
            )}
          </main>

          {/* Full-Bleed Nordic Fjord & Aurora Finale Footer */}
          <footer className="relative z-10 flex min-h-[78vh] w-full flex-col items-center justify-start overflow-hidden bg-[#040B1A] px-4 pt-16 text-center sm:min-h-screen sm:pt-24">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-cover bg-bottom"
              style={{
                backgroundImage: "url('/images/birthday/aurora-footer.webp')",
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#040B1A] via-[#040B1A]/75 to-transparent"
            />
            <motion.div
              aria-hidden="true"
              animate={{ opacity: [0.2, 0.5, 0.2] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_68%,rgba(52,211,153,0.22),transparent_45%)] mix-blend-screen"
            />

            <div className="relative z-10 mx-auto max-w-xl">
              <p
                className={`text-[11px] font-bold uppercase tracking-[0.3em] text-[#A7F3D0] ${cinzel.className}`}
              >
                May Every Star Shine For You
              </p>
              <h3
                className={`mt-2 text-4xl font-normal text-[#FFF8E7] drop-shadow-[0_4px_20px_rgba(4,11,26,0.95)] sm:text-6xl ${greatVibes.className}`}
              >
                Happy {ageLabel}Birthday, {website.names.partner}
              </h3>

              <button
                type="button"
                onClick={handleReplayDoors}
                className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#F7DDA1]/55 bg-[#07162B]/85 px-5 py-2.5 text-xs font-bold text-[#F7DDA1] shadow-xl backdrop-blur-md transition hover:border-[#34D399] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Replay Northern Lights Surprise
              </button>
              <p className="mt-4 text-xs text-slate-300/90 drop-shadow">
                Crafted with LoveLink •{" "}
                <Link
                  href="/create/birthday"
                  className="text-[#34D399] hover:underline"
                >
                  Create your own birthday site
                </Link>
              </p>
            </div>
          </footer>

          {(isDemo || previewMode) && (
            <Link
              href="/create/birthday"
              className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 rounded-full border border-[#F7DDA1]/70 bg-[#071A2F]/95 px-4 py-2.5 text-xs font-bold text-[#FFF8E7] shadow-2xl backdrop-blur-md transition hover:scale-105"
            >
              Use this template <span className="text-[#34D399]">₹{BASE_PRICE}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
