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
  Download,
  Gem,
  Heart,
  Infinity as InfinityIcon,
  RotateCcw,
  Sparkles,
  Stars,
  X,
} from "lucide-react";
import { VoiceNoteCard } from "@/components/surprise/VoiceNoteCard";
import { formatSpecialDate } from "@/lib/date";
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

const ROSE_PETALS = [
  { left: "8%", delay: 0, dur: 11, size: 12, drift: 18 },
  { left: "18%", delay: 2.2, dur: 13, size: 10, drift: -22 },
  { left: "29%", delay: 1.1, dur: 10.5, size: 14, drift: 15 },
  { left: "44%", delay: 3.4, dur: 12.5, size: 11, drift: -16 },
  { left: "61%", delay: 0.7, dur: 11.5, size: 13, drift: 20 },
  { left: "74%", delay: 2.8, dur: 13.5, size: 10, drift: -18 },
  { left: "86%", delay: 1.5, dur: 12, size: 12, drift: 14 },
  { left: "93%", delay: 3.9, dur: 14, size: 11, drift: -15 },
];

const CANDLE_BOKEH = [
  { left: "9%", top: "20%", size: 8, delay: 0, dur: 4.2 },
  { left: "22%", top: "68%", size: 6, delay: 1.2, dur: 5.0 },
  { left: "36%", top: "16%", size: 9, delay: 0.5, dur: 4.6 },
  { left: "64%", top: "22%", size: 7, delay: 1.6, dur: 4.4 },
  { left: "79%", top: "18%", size: 9, delay: 0.4, dur: 4.9 },
  { left: "88%", top: "64%", size: 7, delay: 1.4, dur: 4.7 },
];

interface ProposalTemplateProps {
  website: WebsiteData;
  nightMode?: boolean;
  isDemo?: boolean;
  previewMode?: boolean;
  initialOpened?: boolean;
  slug?: string;
  onEditSection?: (section: GatewayEditSection) => void;
}

export function ProposalTemplate({
  website,
  isDemo = false,
  previewMode = false,
  initialOpened = false,
  slug = "demo-proposal",
  onEditSection,
}: ProposalTemplateProps) {
  const [isOpened, setIsOpened] = useState(initialOpened);
  const [doorSwing, setDoorSwing] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [downloadingBook, setDownloadingBook] = useState(false);
  const [downloadedBook, setDownloadedBook] = useState(false);
  const [noOffset, setNoOffset] = useState({ x: 0, y: 0 });
  const [noAttempts, setNoAttempts] = useState(0);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const coverPhoto =
    website.photos[0] || "/images/demo/couple-roses.webp";
  const partnerName = website.names.partner || "My Love";
  const senderName = website.names.sender || "Yours";
  const formattedDate =
    formatSpecialDate(website.specialDate)?.formattedDate || website.specialDate;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const shareUrl = `${window.location.origin}/s/${slug || website.slug || "demo-proposal"}`;
    QRCode.toDataURL(shareUrl, {
      width: 240,
      margin: 1,
      color: { dark: "#3D0B1B", light: "#FFF8F0" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [slug, website.slug]);

  const handleOpenDoors = () => {
    if (doorSwing) return;
    setDoorSwing(true);
    setTimeout(() => {
      setIsOpened(true);
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
    }, 950);
  };

  const handleReplayDoors = () => {
    setIsOpened(false);
    setDoorSwing(false);
    setAccepted(false);
    setNoOffset({ x: 0, y: 0 });
    setNoAttempts(0);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  };

  const dodgeNoButton = () => {
    const x = Math.round((Math.random() - 0.5) * 200);
    const y = Math.round((Math.random() - 0.5) * 110);
    setNoOffset({ x, y });
    setNoAttempts((prev) => prev + 1);
  };

  const handleYes = async () => {
    setAccepted(true);
    try {
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 140,
        spread: 90,
        origin: { y: 0.6 },
        colors: ["#e11d48", "#f43f5e", "#F5D68A", "#fda4af", "#ffffff"],
      });
    } catch {
      // ignore if confetti fails to load
    }
  };

  const scrollByCard = (dir: "left" | "right") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: dir === "left" ? -260 : 260,
      behavior: "smooth",
    });
  };

  const proposalStats = [
    {
      icon: InfinityIcon,
      title: "Forever",
      sub: "Always & Always",
      color: "text-[#F5D68A]",
    },
    {
      icon: Heart,
      title: "100%",
      sub: "Pure Love",
      color: "text-rose-400",
    },
    {
      icon: Gem,
      title: "1 Question",
      sub: "Endless Memories",
      color: "text-[#F5D68A]",
    },
    {
      icon: Stars,
      title: "All Heart",
      sub: "Made For You",
      color: "text-rose-300",
    },
  ];

  const noteSnippet =
    website.extraData?.proposalNote?.trim() ||
    (website.message.trim().length > 90
      ? `${website.message.trim().slice(0, 88).trimEnd()}…`
      : website.message.trim()) ||
    "My favourite part of every day is you.";

  return (
    <div className="relative min-h-screen w-full overflow-x-clip bg-[#16040A] text-[#FFF5EE]">
      <AnimatePresence mode="wait">
        {!isOpened ? (
          /* ================================================================
             STAGE 1: 3D VELVET ROSE & GOLD WAX-SEALED PALACE DOORS GATE
             ================================================================ */
          <motion.section
            key="velvet-gate"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.45 } }}
            className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-[#16040A]"
          >
            {/* Revealed Candlelit Hero Preview Behind Doors */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-50"
              style={{
                backgroundImage:
                  "url('/images/valentine/valentine-hero-desktop.webp')",
              }}
            />

            {/* 3D Swinging Left & Right Doors */}
            <div
              className="pointer-events-none absolute inset-0 flex"
              style={{ perspective: "1600px" }}
            >
              {/* Left Door */}
              <motion.div
                animate={{ rotateY: doorSwing ? -108 : 0 }}
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "left center" }}
                className="relative h-full w-1/2 overflow-hidden border-r border-[#F5D68A]/35 shadow-2xl"
              >
                <div
                  className="absolute inset-0 hidden bg-cover bg-no-repeat md:block"
                  style={{
                    backgroundImage:
                      "url('/images/valentine/valentine-gate-desktop.webp')",
                    backgroundPosition: "left center",
                    backgroundSize: "200% 100%",
                  }}
                />
                <div
                  className="absolute inset-0 bg-cover bg-no-repeat md:hidden"
                  style={{
                    backgroundImage:
                      "url('/images/valentine/valentine-gate-mobile.webp')",
                    backgroundPosition: "left center",
                    backgroundSize: "200% 100%",
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-black/50" />
              </motion.div>

              {/* Right Door */}
              <motion.div
                animate={{ rotateY: doorSwing ? 108 : 0 }}
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "right center" }}
                className="relative h-full w-1/2 overflow-hidden border-l border-[#F5D68A]/35 shadow-2xl"
              >
                <div
                  className="absolute inset-0 hidden bg-cover bg-no-repeat md:block"
                  style={{
                    backgroundImage:
                      "url('/images/valentine/valentine-gate-desktop.webp')",
                    backgroundPosition: "right center",
                    backgroundSize: "200% 100%",
                  }}
                />
                <div
                  className="absolute inset-0 bg-cover bg-no-repeat md:hidden"
                  style={{
                    backgroundImage:
                      "url('/images/valentine/valentine-gate-mobile.webp')",
                    backgroundPosition: "right center",
                    backgroundSize: "200% 100%",
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-l from-black/35 via-transparent to-black/50" />
              </motion.div>
            </div>

            {/* Frameless Center Velvet Seal & Names Floating Directly Over Doors */}
            <motion.div
              animate={{
                opacity: doorSwing ? 0 : 1,
                scale: doorSwing ? 0.94 : 1,
              }}
              transition={{ duration: 0.4 }}
              className="relative z-10 mx-4 flex max-w-lg flex-col items-center px-6 py-8 text-center"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 -z-10 rounded-full bg-[radial-gradient(circle,rgba(22,4,10,0.62)_0%,rgba(22,4,10,0)_72%)] blur-xl"
              />
              <p
                className={`text-[10px] font-bold uppercase tracking-[0.34em] text-[#F5D68A] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:text-xs ${cinzel.className}`}
              >
                A Private Keepsake For
              </p>

              <button
                type="button"
                onClick={() => previewMode && onEditSection?.("couple")}
                className={`mt-3 text-6xl font-normal leading-tight text-[#FFF5EE] drop-shadow-[0_6px_28px_rgba(0,0,0,0.95)] sm:text-7xl ${greatVibes.className} ${
                  previewMode ? "cursor-pointer hover:text-[#F5D68A]" : "cursor-default"
                }`}
              >
                {partnerName}
              </button>

              <div className="mt-2 flex items-center gap-3 text-xs tracking-[0.22em] text-[#F5D68A] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
                <span className="h-px w-8 bg-[#F5D68A]/55" />
                <span className={cinzel.className}>FROM {senderName.toUpperCase()}</span>
                <span className="h-px w-8 bg-[#F5D68A]/55" />
              </div>

              {formattedDate && (
                <p className="mt-3 rounded-full border border-[#F5D68A]/35 bg-[#1B050C]/65 px-4 py-1 text-[11px] font-medium tracking-wider text-[#FDE6D8] backdrop-blur-sm">
                  {formattedDate}
                </p>
              )}

              <motion.button
                type="button"
                onClick={handleOpenDoors}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.96 }}
                className="group relative mt-7 inline-flex items-center gap-3 rounded-full border border-[#F5D68A]/70 bg-gradient-to-r from-[#7E122B] via-[#9E1B3B] to-[#7E122B] px-8 py-3.5 text-sm font-bold tracking-wide text-[#FFF5EE] shadow-[0_12px_40px_rgba(158,27,59,0.6)] transition hover:border-[#F5D68A]"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F5D68A] text-[#3D0B1B] shadow-inner transition-transform group-hover:rotate-12">
                  <Heart className="h-3.5 w-3.5 fill-current" />
                </span>
                <span className={cinzel.className}>Tap to Open</span>
              </motion.button>
            </motion.div>
          </motion.section>
        ) : (
          /* ================================================================
             STAGE 2: FULL-BLEED VELVET ROSE & CANDLELIGHT EXPERIENCE
             ================================================================ */
          <motion.div
            key="velvet-opened"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.65 }}
            className="relative w-full"
          >
            {/* 1. Full-Bleed Candlelit Hero */}
            <header className="relative flex min-h-screen w-full flex-col items-center justify-between overflow-hidden px-4 pb-10 pt-14 text-center sm:pt-20">
              {/* Desktop Hero Image */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden bg-cover bg-center md:block"
                style={{
                  backgroundImage:
                    "url('/images/valentine/valentine-hero-desktop.webp')",
                }}
              />
              {/* Mobile Hero Image */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-cover bg-center md:hidden"
                style={{
                  backgroundImage:
                    "url('/images/valentine/valentine-hero-mobile.webp')",
                }}
              />
              {/* Top Gradient Scrim for Crisp Typography */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#16040A]/80 via-[#16040A]/25 to-[#16040A]"
              />

              {/* Top Eyebrow & Couple Names */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.85, ease: "easeOut" }}
                className="relative z-10 mx-auto max-w-3xl"
              >
                <p
                  className={`text-[11px] font-bold uppercase tracking-[0.34em] text-[#F5D68A] sm:text-xs ${cinzel.className}`}
                >
                  A Valentine &amp; Proposal Keepsake
                </p>

                <h1
                  onClick={() => previewMode && onEditSection?.("couple")}
                  className={`mt-3 text-5xl font-normal leading-tight text-[#FFF5EE] drop-shadow-[0_6px_30px_rgba(0,0,0,0.95)] sm:text-7xl md:text-8xl ${greatVibes.className} ${
                    previewMode ? "cursor-pointer hover:text-[#F5D68A]" : ""
                  }`}
                >
                  For {partnerName}
                </h1>

                <p
                  className={`mt-2 text-sm tracking-[0.26em] text-[#F5D68A]/90 sm:text-base ${cinzel.className}`}
                >
                  WITH ALL MY LOVE, {senderName.toUpperCase()}
                </p>

                {formattedDate && (
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#F5D68A]/40 bg-[#220610]/75 px-5 py-1.5 text-xs font-medium tracking-wider text-[#FDE6D8] backdrop-blur-md">
                    <Sparkles className="h-3.5 w-3.5 text-[#F5D68A]" />
                    {formattedDate}
                  </div>
                )}
              </motion.div>

              {/* Bottom Scroll Cue */}
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                className="relative z-10 flex flex-col items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-[#F5D68A]/85"
              >
                <span>Scroll to Read My Heart</span>
                <ChevronDown className="h-4 w-4" />
              </motion.div>
            </header>

            {/* 2. Sticky Velvet Rose & Candlelight Canvas */}
            <div className="relative w-full">
              <div className="pointer-events-none sticky top-0 z-0 h-screen w-full overflow-hidden">
                <div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{
                    backgroundImage:
                      "url('/images/valentine/valentine-bg-sticky.webp')",
                  }}
                />
                <div className="absolute inset-0 bg-[#16040A]/45" />

                {/* Subtle Candle Bokeh Orbs */}
                {CANDLE_BOKEH.map((orb, i) => (
                  <motion.span
                    key={i}
                    animate={{
                      opacity: [0.18, 0.55, 0.18],
                      scale: [1, 1.3, 1],
                    }}
                    transition={{
                      duration: orb.dur,
                      delay: orb.delay,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    style={{
                      left: orb.left,
                      top: orb.top,
                      width: orb.size,
                      height: orb.size,
                    }}
                    className="absolute rounded-full bg-[#F5D68A] blur-[2px]"
                  />
                ))}

                {/* Low-Opacity Floating Rose Petals Behind Content */}
                {ROSE_PETALS.map((petal, i) => (
                  <motion.span
                    key={i}
                    initial={{ y: "-8vh", opacity: 0, rotate: 0 }}
                    animate={{
                      y: "108vh",
                      x: [0, petal.drift, -petal.drift / 2, petal.drift],
                      opacity: [0, 0.28, 0.24, 0],
                      rotate: [0, 120, 260, 360],
                    }}
                    transition={{
                      duration: petal.dur,
                      delay: petal.delay,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                    style={{
                      left: petal.left,
                      width: petal.size,
                      height: petal.size * 1.3,
                    }}
                    className="absolute rounded-tl-full rounded-br-full bg-gradient-to-br from-rose-500/70 to-[#6B1028]/70 blur-[0.3px]"
                  />
                ))}
              </div>

              {/* Scrollable Story Content */}
              <main className="relative z-10 mx-auto -mt-[100vh] flex w-full max-w-4xl flex-col gap-10 px-4 pb-20 pt-14 sm:gap-12 sm:px-6 sm:pt-20">
                {/* Voice Note Player (if recorded or demo) */}
                {(website.extraData?.voiceNoteUrl || isDemo) && (
                  <VoiceNoteCard
                    url={
                      website.extraData?.voiceNoteUrl || "/audio/sampleaudio.mp3"
                    }
                    senderName={senderName}
                    partnerName={partnerName}
                    nightMode
                    isDemo={!website.extraData?.voiceNoteUrl}
                  />
                )}

                {/* 3. Main Proposal Letter & Runaway NO / YES Stage */}
                <motion.section
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  className="relative overflow-hidden rounded-[2rem] border border-[#F5D68A]/30 bg-[#220610]/85 p-6 shadow-[0_24px_70px_rgba(0,0,0,0.65)] backdrop-blur-md sm:p-10"
                >
                  <div className="text-center">
                    <p
                      className={`text-[10px] font-bold uppercase tracking-[0.32em] text-[#F5D68A] ${cinzel.className}`}
                    >
                      Written Only For You
                    </p>
                    <h2
                      className={`mt-2 text-4xl font-normal text-[#FFF5EE] sm:text-5xl ${greatVibes.className}`}
                    >
                      A Special Question for You
                    </h2>
                    <div className="mt-2 flex items-center justify-center gap-2 text-[#F5D68A]">
                      <span className="h-px w-12 bg-[#F5D68A]/45" />
                      <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
                      <span className="h-px w-12 bg-[#F5D68A]/45" />
                    </div>
                  </div>

                  <div className="mt-8 grid items-center gap-8 md:grid-cols-12">
                    {/* Tilted Polaroid */}
                    <motion.div
                      initial={{ opacity: 0, scale: 0.94, rotate: -5 }}
                      whileInView={{ opacity: 1, scale: 1, rotate: -2 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7 }}
                      onClick={() => previewMode && onEditSection?.("gallery")}
                      className={`flex justify-center md:col-span-5 ${
                        previewMode ? "cursor-pointer" : ""
                      }`}
                    >
                      <div className="relative w-56 rounded-xl border border-[#F5D68A]/40 bg-[#FAF4EC] p-3 pb-5 text-[#3D0B1B] shadow-2xl transition-transform duration-300 hover:rotate-0 sm:w-64">
                        <div className="overflow-hidden rounded-lg bg-[#220610]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={coverPhoto}
                            alt={`${senderName} and ${partnerName}`}
                            className="aspect-square w-full object-cover"
                          />
                        </div>
                        <p
                          className={`mt-3 text-center text-2xl font-normal text-[#7E122B] ${greatVibes.className}`}
                        >
                          You &amp; Me ♡
                        </p>
                      </div>
                    </motion.div>

                    {/* Letter & Proposal Buttons */}
                    <div className="text-center md:col-span-7">
                      <p
                        onClick={() => previewMode && onEditSection?.("message")}
                        className={`whitespace-pre-line font-serif text-base italic leading-relaxed text-[#FFF5EE]/90 sm:text-lg ${
                          previewMode ? "cursor-pointer hover:text-[#F5D68A]" : ""
                        }`}
                      >
                        {website.message}
                      </p>

                      {!accepted ? (
                        <>
                          <p
                            className={`mt-6 text-4xl font-normal text-[#F5D68A] sm:text-5xl ${greatVibes.className}`}
                          >
                            {website.extraData?.proposalQuestion ||
                              "Will you be my Valentine forever?"}
                          </p>

                          {noAttempts > 0 && (
                            <p className="mt-2 text-xs font-semibold text-rose-300">
                              Nice try! That button won&apos;t let you say no 😉
                            </p>
                          )}

                          <div className="relative mt-6 flex min-h-[76px] flex-wrap items-center justify-center gap-4">
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.07 }}
                              whileTap={{ scale: 0.95 }}
                              animate={{
                                boxShadow: [
                                  "0 10px 28px rgba(225,29,72,0.35)",
                                  "0 14px 40px rgba(245,214,138,0.45)",
                                  "0 10px 28px rgba(225,29,72,0.35)",
                                ],
                              }}
                              transition={{
                                boxShadow: {
                                  duration: 2.2,
                                  repeat: Infinity,
                                  ease: "easeInOut",
                                },
                              }}
                              onClick={handleYes}
                              className="inline-flex min-h-[50px] items-center gap-2 rounded-full border border-[#F5D68A]/70 bg-gradient-to-r from-[#9E1B3B] via-[#C81E4C] to-[#9E1B3B] px-8 py-3 text-sm font-bold text-white shadow-xl"
                            >
                              <Gem className="h-4 w-4 text-[#F5D68A]" />
                              Yes, Always! ♡
                            </motion.button>

                            <motion.button
                              type="button"
                              animate={{ x: noOffset.x, y: noOffset.y }}
                              transition={{
                                type: "spring",
                                stiffness: 360,
                                damping: 20,
                              }}
                              onMouseEnter={dodgeNoButton}
                              onPointerEnter={dodgeNoButton}
                              onTouchStart={dodgeNoButton}
                              onClick={dodgeNoButton}
                              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-[#F5D68A]/35 bg-[#16040A]/80 px-6 py-2.5 text-sm font-semibold text-[#FDE6D8] shadow-sm"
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
                          className="mt-6 rounded-2xl border border-[#F5D68A]/50 bg-gradient-to-r from-[#7E122B] via-[#A91B42] to-[#7E122B] p-6 text-white shadow-2xl"
                        >
                          <div className="text-4xl">💍❤️🌹</div>
                          <h3
                            className={`mt-2 text-3xl font-normal text-[#F5D68A] ${greatVibes.className}`}
                          >
                            She Said YES!
                          </h3>
                          <p className="mt-1 text-xs text-white/90">
                            {senderName} &amp; {partnerName} — forever starts right
                            now.
                          </p>
                        </motion.div>
                      )}
                    </div>
                  </div>
                </motion.section>

                {/* 4. 4-Column Romantic Stats Bar */}
                <section className="grid grid-cols-2 divide-y divide-[#F5D68A]/15 rounded-3xl border border-[#F5D68A]/25 bg-[#220610]/80 shadow-xl backdrop-blur-md sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                  {proposalStats.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="flex flex-col items-center justify-center px-3 py-5 text-center"
                      >
                        <Icon className={`h-5 w-5 ${item.color}`} />
                        <span
                          className={`mt-2 text-sm font-bold text-[#FFF5EE] sm:text-base ${cinzel.className}`}
                        >
                          {item.title}
                        </span>
                        <span
                          className={`text-lg text-[#F5D68A]/85 ${greatVibes.className}`}
                        >
                          {item.sub}
                        </span>
                      </div>
                    );
                  })}
                </section>

                {/* 5. Open Cotton-Paper Keepsake Book Spread */}
                <motion.section
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  className="relative overflow-hidden rounded-[2rem] border border-[#F5D68A]/30 bg-gradient-to-br from-[#4F101A]/95 via-[#6B1523]/95 to-[#360911]/95 px-5 py-10 text-center text-[#FAF6F0] shadow-2xl backdrop-blur-md sm:px-10 sm:py-14"
                >
                  <div className="relative z-10 mx-auto max-w-3xl">
                    <p
                      className={`text-2xl text-[#F5D68A] sm:text-3xl ${greatVibes.className}`}
                    >
                      A Keepsake Spread
                    </p>
                    <h3 className="mt-1 font-serif text-3xl font-semibold leading-tight text-[#FAF6F0] sm:text-4xl">
                      A note only{" "}
                      <span className="font-normal italic">you could write.</span>
                    </h3>

                    {/* Open Cotton-Paper Book Card */}
                    <div className="relative mx-auto mt-8 grid overflow-hidden rounded-2xl border border-[#E5D7C6] bg-[#F6EFE3] text-left shadow-[0_25px_60px_rgba(0,0,0,0.45)] sm:grid-cols-2">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/10 to-transparent sm:block"
                      />
                      <div className="flex items-center justify-center gap-3 p-5 sm:p-7">
                        {website.photos.length >= 2 ? (
                          <>
                            <div className="w-1/2 -rotate-2 rounded-md border border-[#E6DAC8] bg-white p-2 pb-5 shadow-md">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={website.photos[0]}
                                alt={`${senderName} and ${partnerName} memory 1`}
                                className="aspect-[3/4] w-full rounded-xs object-cover"
                              />
                            </div>
                            <div className="w-1/2 rotate-1 rounded-md border border-[#E6DAC8] bg-white p-2 pb-5 shadow-md">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={website.photos[1]}
                                alt={`${senderName} and ${partnerName} memory 2`}
                                className="aspect-[3/4] w-full rounded-xs object-cover"
                              />
                            </div>
                          </>
                        ) : (
                          <div className="w-48 -rotate-1 rounded-md border border-[#E6DAC8] bg-white p-2.5 pb-6 shadow-md sm:w-56">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={coverPhoto}
                              alt={`${senderName} and ${partnerName}`}
                              className="aspect-[3/4] w-full rounded-xs object-cover"
                            />
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col items-center justify-center p-6 text-center sm:p-8">
                        <p
                          className={`text-2xl text-[#9E1E2B]/85 ${greatVibes.className}`}
                        >
                          For {partnerName},
                        </p>
                        <p
                          className={`mt-2 text-2xl leading-relaxed text-[#9E1E2B] sm:text-3xl ${greatVibes.className}`}
                        >
                          {noteSnippet}
                        </p>
                        <Heart className="mt-3 h-6 w-6 text-[#9E1E2B]" />
                        <p
                          className={`mt-2 text-2xl text-[#9E1E2B]/90 ${greatVibes.className}`}
                        >
                          — {senderName}
                        </p>
                      </div>
                    </div>

                    {/* Download High-Res Keepsake Book Card */}
                    <div className="mt-7 flex flex-col items-center gap-3">
                      <button
                        type="button"
                        disabled={downloadingBook}
                        onClick={async () => {
                          setDownloadingBook(true);
                          try {
                            await downloadKeepsakeBookCard({
                              slug: website.slug,
                              partnerName,
                              senderName,
                              note: noteSnippet,
                              photos:
                                website.photos.length > 0
                                  ? website.photos
                                  : [coverPhoto],
                            });
                            setDownloadedBook(true);
                            setTimeout(() => setDownloadedBook(false), 2500);
                          } finally {
                            setDownloadingBook(false);
                          }
                        }}
                        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-[#F5D68A]/40 bg-[#FAF6F0] px-6 py-2.5 text-xs font-bold text-[#4E1818] shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-60 sm:text-sm"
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

                {/* 6. Horizontal Photo Memory Strip */}
                {website.photos.length > 1 && (
                  <section className="rounded-[2rem] border border-[#F5D68A]/25 bg-[#220610]/85 p-6 shadow-xl backdrop-blur-md">
                    <div className="mb-4 flex items-center justify-between">
                      <div>
                        <p
                          className={`text-[10px] font-bold uppercase tracking-[0.28em] text-[#F5D68A] ${cinzel.className}`}
                        >
                          Captured Moments
                        </p>
                        <h3 className="font-serif text-xl font-bold text-[#FFF5EE]">
                          Our Memories Together ({website.photos.length})
                        </h3>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => scrollByCard("left")}
                          aria-label="Scroll photos left"
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F5D68A]/40 bg-[#16040A] text-[#F5D68A] transition hover:bg-[#3D0B1B]"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollByCard("right")}
                          aria-label="Scroll photos right"
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-[#F5D68A]/40 bg-[#16040A] text-[#F5D68A] transition hover:bg-[#3D0B1B]"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div
                      ref={scrollRef}
                      className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [scrollbar-color:#F5D68A_transparent] [scrollbar-width:thin]"
                    >
                      {website.photos.map((photo, idx) => (
                        <div
                          key={photo + idx}
                          className="w-52 shrink-0 snap-start overflow-hidden rounded-2xl border border-[#F5D68A]/40 bg-[#16040A] p-1.5 shadow-lg sm:w-60"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo}
                            alt={`Couple moment ${idx + 1}`}
                            loading="lazy"
                            className="aspect-[4/3] w-full rounded-xl object-cover"
                          />
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* 7. Matching Burgundy Velvet QR Keepsake Card */}
                {(isDemo || previewMode) && (
                  <section className="rounded-[2rem] border border-[#F5D68A]/25 bg-[#220610]/85 p-6 text-center shadow-2xl backdrop-blur-md sm:p-8">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border border-[#F5D68A]/35 bg-[#3D0B1B] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#F5D68A] ${cinzel.className}`}
                    >
                      <Sparkles className="h-3 w-3" />
                      Included Free After Payment
                    </span>
                    <h3 className="mt-3 font-serif text-2xl font-bold text-[#FFF5EE] sm:text-3xl">
                      Printable Velvet QR Keepsake Card
                    </h3>
                    <p className="mx-auto mt-1 max-w-md text-xs text-[#FDE6D8]/75">
                      Slip this scannable QR card inside a bouquet, chocolate box,
                      or handwritten letter.
                    </p>

                    <div className="mx-auto mt-6 max-w-xs overflow-hidden rounded-2xl border border-[#F5D68A]/55 bg-gradient-to-b from-[#4B0E21] via-[#2B0713] to-[#1A040B] p-6 text-center shadow-2xl">
                      <p
                        className={`text-[9px] font-bold uppercase tracking-[0.28em] text-[#F5D68A] ${cinzel.className}`}
                      >
                        FOR {partnerName.toUpperCase()} • FROM{" "}
                        {senderName.toUpperCase()}
                      </p>
                      <h4
                        className={`mt-2 text-3xl font-normal text-[#FFF5EE] ${greatVibes.className}`}
                      >
                        For you, always.
                      </h4>
                      <div className="mx-auto my-3 flex h-9 w-9 items-center justify-center rounded-full border border-[#F5D68A]/45 bg-[#16040A] text-[#F5D68A]">
                        <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
                      </div>
                      <p className="line-clamp-3 font-serif text-xs italic leading-relaxed text-[#FDE6D8]/85">
                        &ldquo;{noteSnippet}&rdquo;
                      </p>
                      <div className="mx-auto mt-4 inline-block rounded-xl border border-[#F5D68A]/60 bg-[#FFF8F0] p-2 shadow-lg">
                        {qrDataUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={qrDataUrl}
                            alt={`QR code for ${partnerName}`}
                            className="h-24 w-24"
                          />
                        ) : (
                          <div className="h-24 w-24 animate-pulse rounded bg-[#3D0B1B]/15" />
                        )}
                      </div>
                      <p className="mt-2.5 text-[10px] font-medium tracking-wider text-[#FDE6D8]/80">
                        Scan with love
                      </p>
                      <p className="text-[10px] font-bold text-[#F5D68A]">
                        lovelink.in
                      </p>
                    </div>
                  </section>
                )}
              </main>
            </div>

            {/* 8. Full-Bleed Candlelit Floral Arch Finale Footer */}
            <footer className="relative z-10 flex min-h-[76vh] w-full flex-col items-center justify-start overflow-hidden bg-[#16040A] px-4 pt-16 text-center sm:min-h-[90vh] sm:pt-24">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-cover bg-bottom"
                style={{
                  backgroundImage:
                    "url('/images/valentine/valentine-footer.webp')",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-[#16040A] via-[#16040A]/75 to-transparent"
              />

              <div className="relative z-10 mx-auto max-w-xl">
                <p
                  className={`text-[11px] font-bold uppercase tracking-[0.3em] text-[#F5D68A] ${cinzel.className}`}
                >
                  Every Tomorrow With You
                </p>
                <h3
                  className={`mt-2 text-4xl font-normal text-[#FFF5EE] drop-shadow-[0_4px_20px_rgba(0,0,0,0.95)] sm:text-6xl ${greatVibes.className}`}
                >
                  I found my forever in you, {partnerName}
                </h3>

                <button
                  type="button"
                  onClick={handleReplayDoors}
                  className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#F5D68A]/55 bg-[#220610]/85 px-5 py-2.5 text-xs font-bold text-[#F5D68A] shadow-xl backdrop-blur-md transition hover:border-[#F5D68A] hover:text-white"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Replay Valentine Surprise
                </button>
                <p className="mt-4 text-xs text-[#FDE6D8]/85 drop-shadow">
                  Crafted with LoveLink •{" "}
                  <Link
                    href="/create/proposal"
                    className="text-[#F5D68A] hover:underline"
                  >
                    Create your own Valentine site
                  </Link>
                </p>
              </div>
            </footer>

            {(isDemo || previewMode) && (
              <Link
                href="/create/proposal"
                className="fixed bottom-4 right-4 z-30 inline-flex items-center gap-2 rounded-full border border-[#F5D68A]/70 bg-[#220610]/95 px-4 py-2.5 text-xs font-bold text-[#FFF5EE] shadow-2xl backdrop-blur-md transition hover:scale-105"
              >
                Use this template{" "}
                <span className="text-[#F5D68A]">₹{BASE_PRICE}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
