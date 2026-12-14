"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Heart,
  Infinity as InfinityIcon,
  Maximize2,
  MessageCircle,
  Moon,
  Pause,
  PenLine,
  Play,
  Smile,
  Sparkles,
  Sun,
  X,
} from "lucide-react";
import { formatSpecialDate } from "@/lib/date";
import { WebsiteData } from "@/types/website";

export function HeartSwirlSvg({ className = "w-24 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M4 28 C25 28, 38 14, 52 18 C60 20, 62 28, 56 30 C50 32, 47 24, 54 17 C60 11, 70 12, 72 19 C74 26, 62 32, 58 34 C72 30, 92 22, 114 14"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="2 0"
      />
    </svg>
  );
}

interface StoryHeroProps {
  website: WebsiteData;
  badgeText?: string;
  subtitle?: string;
  nightMode: boolean;
  onToggleNightMode: () => void;
}

const HERO_BG_BY_TEMPLATE: Record<string, string> = {
  timeline: "/images/dreamy-sunset-love-story.webp",
  proposal: "/images/romantic-heartlit-rose-proposal.webp",
  birthday: "/images/romantic-lakeside-birthday.webp",
  reasons: "/images/template-reasons.webp",
  gallery: "/images/template-gallery.webp",
  wedding: "/images/wedding/wedding-mandap.webp",
};

export function StoryHero({
  website,
  badgeText = "Our Love Story",
  subtitle = "Two hearts... One beautiful story ♡",
  nightMode,
  onToggleNightMode,
}: StoryHeroProps) {
  const heroBg =
    HERO_BG_BY_TEMPLATE[website.template] ||
    "/images/dreamy-sunset-love-story.webp";

  return (
    <section className="relative overflow-hidden bg-[#2b102f] pb-24 pt-5 text-white sm:pb-32 sm:pt-7">
      {/* Template-Specific Hero Background Image + Dreamy Sunset Gradient Overlay */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroBg}
          alt=""
          fetchPriority="high"
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1f0826]/75 via-[#651c47]/45 to-[#d96578]/70" />

        {/* Twinkling stars */}
        {[
          { top: "12%", left: "18%", delay: 0 },
          { top: "20%", left: "78%", delay: 0.6 },
          { top: "15%", left: "48%", delay: 1.1 },
          { top: "34%", left: "34%", delay: 0.3 },
          { top: "30%", left: "86%", delay: 1.5 },
          { top: "44%", left: "64%", delay: 0.9 },
        ].map((star, idx) => (
          <motion.span
            key={idx}
            animate={{ opacity: [0.25, 0.95, 0.25], scale: [0.9, 1.25, 0.9] }}
            transition={{
              duration: 2.8,
              delay: star.delay,
              repeat: Infinity,
            }}
            style={{ top: star.top, left: star.left }}
            className="absolute h-1.5 w-1.5 rounded-full bg-amber-100 shadow-[0_0_8px_#fde68a]"
          />
        ))}
      </div>

      {/* Top Glass Bar */}
      <div className="relative z-10 mx-auto flex max-w-5xl items-center justify-between px-4 sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-md">
          <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
          <span>{badgeText}</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleNightMode}
            aria-label={nightMode ? "Switch to blush theme" : "Switch to twilight theme"}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25"
          >
            {nightMode ? (
              <Sun className="h-4 w-4 text-amber-200" />
            ) : (
              <Moon className="h-4 w-4 text-rose-100" />
            )}
          </button>
        </div>
      </div>

      {/* Hero Names & Flourish */}
      <div className="relative z-10 mx-auto mt-10 max-w-3xl px-4 text-center sm:mt-14">
        {website.template === "proposal" ? (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <p className="font-script text-4xl font-semibold text-white/95 drop-shadow sm:text-5xl">
              Will You
            </p>
            <h1 className="font-script text-6xl font-bold leading-none tracking-wide text-rose-200 drop-shadow-[0_0_28px_rgba(244,63,94,0.85)] sm:text-8xl">
              Marry Me?
            </h1>
          </motion.div>
        ) : (
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="font-script text-5xl font-bold leading-tight tracking-wide text-white drop-shadow-[0_4px_24px_rgba(255,180,200,0.45)] sm:text-7xl"
          >
            {website.names.sender} &amp; {website.names.partner}
          </motion.h1>
        )}

        <div className="mx-auto mt-1 flex items-center justify-center text-rose-200/80">
          <HeartSwirlSvg className="h-7 w-28" />
        </div>

        <p className="mt-2 font-serif text-base italic text-rose-100/90 sm:text-lg">
          {website.template === "proposal"
            ? "Not just today, but forever... ♡"
            : subtitle}
        </p>

        {(() => {
          const parsedDate = formatSpecialDate(website.specialDate);
          if (!parsedDate) return null;
          return (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/95 px-4 py-1.5 text-xs font-bold text-rose-900 shadow-lg">
              <Calendar className="h-3.5 w-3.5 shrink-0 text-rose-500" />
              <span>
                {parsedDate.occasion}: {parsedDate.formattedDate}
              </span>
            </div>
          );
        })()}

        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="mt-7 flex justify-center"
        >
          <a
            href="#story-main"
            aria-label="Scroll to story"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white backdrop-blur-sm hover:bg-white/30"
          >
            <ArrowDown className="h-4 w-4" />
          </a>
        </motion.div>
      </div>

      {/* Soft curved bottom edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1 left-0 right-0 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 70"
          className={`h-8 w-full sm:h-12 ${
            nightMode ? "fill-[#1b0c18]" : "fill-[#fff1f4]"
          }`}
          preserveAspectRatio="none"
        >
          <path d="M0,35 C360,75 1080,0 1440,35 L1440,70 L0,70 Z" />
        </svg>
      </div>
    </section>
  );
}

export function MemorySlideshow({
  photos,
  partnerName,
}: {
  photos: string[];
  partnerName: string;
}) {
  const [index, setIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const dialogRef = useRef<HTMLDialogElement | null>(null);

  useEffect(() => {
    if (!autoPlay || photos.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % photos.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [autoPlay, photos.length]);

  if (photos.length === 0) {
    return (
      <div className="flex aspect-[16/10] w-full flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-rose-400 via-pink-500 to-purple-600 p-6 text-center text-white shadow-inner">
        <Heart className="h-12 w-12 fill-white/80 text-white" />
        <p className="mt-3 font-serif text-lg font-semibold">
          Every moment with {partnerName} is magic
        </p>
      </div>
    );
  }

  const currentPhoto = photos[index % photos.length];

  return (
    <>
      <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-rose-950 shadow-xl shadow-rose-500/15">
        <AnimatePresence mode="wait">
          <motion.img
            key={currentPhoto}
            src={currentPhoto}
            alt={`Memory ${index + 1} with ${partnerName}`}
            initial={{ opacity: 0.35, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.35 }}
            transition={{ duration: 0.6 }}
            className="h-full w-full object-cover"
          />
        </AnimatePresence>

        {/* Warm bokeh gradient */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-rose-950/50 via-transparent to-rose-900/20" />

        {/* Center Play/Pause Slideshow Button */}
        <button
          type="button"
          onClick={() => setAutoPlay((v) => !v)}
          aria-label={autoPlay ? "Pause photo slideshow" : "Play photo slideshow"}
          className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white/80 bg-black/30 text-white backdrop-blur-md transition-transform hover:scale-110"
        >
          {autoPlay ? (
            <Pause className="h-6 w-6" />
          ) : (
            <Play className="h-6 w-6 translate-x-0.5" />
          )}
        </button>

        {/* Bottom Controls */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            {photos.slice(0, 8).map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`View photo ${i + 1}`}
                onClick={() => setIndex(i)}
                className={`h-1.5 rounded-full transition-all ${
                  i === index % photos.length
                    ? "w-5 bg-white"
                    : "w-1.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => dialogRef.current?.showModal()}
            aria-label="Open fullscreen photo"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-black/45 text-white backdrop-blur-sm hover:bg-black/70"
          >
            <Maximize2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Native Fullscreen Lightbox with Prev/Next & Auto-Play */}
      <dialog
        ref={dialogRef}
        aria-label="Fullscreen memory"
        onClick={(e) => {
          if (e.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="w-[92vw] max-w-3xl rounded-3xl border border-rose-200 bg-white p-3 shadow-2xl outline-none"
      >
        <div className="relative">
          <div className="absolute right-2 top-2 z-10 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoPlay((v) => !v)}
              aria-label={autoPlay ? "Pause slideshow" : "Play slideshow"}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black"
            >
              {autoPlay ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4 translate-x-0.5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Close fullscreen photo"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-black/65 text-white hover:bg-black"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setIndex((prev) => (prev - 1 + photos.length) % photos.length)
                }
                className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/80"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setIndex((prev) => (prev + 1) % photos.length)}
                className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/80"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentPhoto}
            alt="Fullscreen memory"
            className="max-h-[82vh] w-full rounded-2xl object-contain"
          />
        </div>
      </dialog>
    </>
  );
}

export function StoryStatsBar({
  website,
  nightMode,
}: {
  website: WebsiteData;
  nightMode: boolean;
}) {
  const parsedDate = formatSpecialDate(website.specialDate);
  const stats = [
    {
      icon: InfinityIcon,
      label: parsedDate?.daysTogether ? "Days Together" : "Together Forever",
      value: parsedDate?.daysTogether
        ? parsedDate.daysTogether.toLocaleString("en-IN")
        : "∞",
      color: "text-rose-500",
    },
    {
      icon: Calendar,
      label: parsedDate ? parsedDate.occasion : "Our Special Day",
      value: parsedDate ? parsedDate.shortDate : "Forever",
      color: "text-pink-500",
    },
    {
      icon: Sparkles,
      label: "Memories",
      value: website.photos.length > 0 ? `${website.photos.length}+` : "A Million",
      color: "text-purple-500",
    },
    {
      icon: Smile,
      label: "Reasons to Love ♡",
      value: "Countless",
      color: "text-rose-500",
    },
  ];

  return (
    <section
      className={`grid grid-cols-2 divide-y divide-rose-100/80 rounded-3xl border shadow-lg sm:grid-cols-4 sm:divide-x sm:divide-y-0 ${
        nightMode
          ? "border-rose-900/60 bg-[#2a1224]/90 text-rose-50 divide-rose-900/50"
          : "border-rose-100 bg-white/90 text-rose-950 shadow-rose-500/5"
      } backdrop-blur-md`}
    >
      {stats.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="flex flex-col items-center justify-center px-3 py-4 text-center"
          >
            <Icon className={`h-5 w-5 ${item.color}`} />
            <span className="mt-1.5 font-serif text-base font-bold sm:text-lg">
              {item.value}
            </span>
            <span
              className={`text-[11px] font-medium ${
                nightMode ? "text-rose-200/70" : "text-rose-950/60"
              }`}
            >
              {item.label}
            </span>
          </div>
        );
      })}
    </section>
  );
}

export function PolaroidLoveNote({
  website,
  nightMode,
}: {
  website: WebsiteData;
  nightMode: boolean;
}) {
  const polaroidPhoto =
    website.photos[0] ||
    "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=800&q=80";

  return (
    <section
      className={`relative overflow-hidden rounded-3xl border p-6 shadow-xl sm:p-8 ${
        nightMode
          ? "border-rose-900/60 bg-[#2a1224]/90 text-rose-50"
          : "border-rose-100 bg-white/95 text-rose-950 shadow-rose-500/10"
      }`}
    >
      <div className="flex flex-col items-center gap-7 sm:flex-row">
        {/* Tilted Polaroid with pink washi tape */}
        <div className="relative shrink-0 -rotate-3 transition-transform hover:rotate-0">
          <span
            aria-hidden="true"
            className="absolute -top-3 left-1/2 z-10 h-5 w-16 -translate-x-1/2 rotate-2 rounded-sm bg-rose-300/75 shadow-sm backdrop-blur-xs"
          />
          <div className="w-48 rounded-lg border border-rose-100 bg-white p-2.5 pb-6 shadow-xl sm:w-52">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={polaroidPhoto}
              alt={`${website.names.sender} and ${website.names.partner}`}
              className="aspect-[4/3] w-full rounded object-cover"
            />
          </div>
        </div>

        {/* Love Note Copy */}
        <div className="flex-1 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 text-sm font-bold text-rose-600">
            <PenLine className="h-4 w-4" />
            <span>Our Love Note</span>
          </div>

          <blockquote
            className={`mt-3 whitespace-pre-line font-serif text-lg italic leading-relaxed sm:text-xl ${
              nightMode ? "text-rose-100" : "text-rose-950/85"
            }`}
          >
            &ldquo;{website.message}&rdquo;
          </blockquote>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 sm:justify-between">
            <p className="font-script text-2xl font-bold text-rose-500">
              — {website.names.sender}, Always &amp; Forever
            </p>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Hey ${website.names.sender} ❤️ I just opened the LoveLink you made for me and loved it!`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#25D366] px-4 py-2 text-xs font-bold text-white shadow-md shadow-emerald-500/20 transition-transform hover:scale-105"
            >
              <MessageCircle className="h-4 w-4 fill-white" />
              Send Reaction on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function StoryFooter() {
  return (
    <footer className="relative mt-20 bg-gradient-to-b from-[#6e1234] to-[#3a071b] pb-12 pt-16 text-center text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-1 left-0 right-0 overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 60"
          className="h-7 w-full fill-[#fff1f4] sm:h-10"
          preserveAspectRatio="none"
        >
          <path d="M0,0 C480,60 960,0 1440,45 L1440,0 L0,0 Z" />
        </svg>
      </div>

      {/* Animated Keepsake Envelope & Floating Hearts Centerpiece */}
      <div
        aria-hidden="true"
        className="relative z-10 mx-auto -mt-28 mb-4 flex h-28 w-48 items-center justify-center"
      >
        {/* Warm Radial Glow */}
        <motion.div
          animate={{ scale: [1, 1.16, 1], opacity: [0.45, 0.75, 0.45] }}
          transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute h-24 w-24 rounded-full bg-rose-400/35 blur-xl"
        />

        {/* Floating Rising Mini Hearts */}
        {[
          { left: "18%", delay: 0, size: "h-3.5 w-3.5", drift: -8 },
          { left: "78%", delay: 0.9, size: "h-3 w-3", drift: 8 },
          { left: "30%", delay: 1.6, size: "h-2.5 w-2.5", drift: -5 },
          { left: "66%", delay: 2.2, size: "h-3.5 w-3.5", drift: 6 },
        ].map((h, i) => (
          <motion.div
            key={i}
            style={{ left: h.left }}
            initial={{ y: 12, opacity: 0, scale: 0.6 }}
            animate={{
              y: [-4, -38],
              x: [0, h.drift],
              opacity: [0, 1, 0],
              scale: [0.6, 1.1, 0.75],
            }}
            transition={{
              duration: 2.8,
              delay: h.delay,
              repeat: Infinity,
              ease: "easeOut",
            }}
            className="absolute bottom-8"
          >
            <Heart className={`${h.size} fill-rose-400 text-rose-300 drop-shadow`} />
          </motion.div>
        ))}

        {/* Twinkling Sparkles */}
        <motion.div
          animate={{ rotate: [0, 18, 0], scale: [0.85, 1.2, 0.85], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-9 top-3 text-amber-300"
        >
          <Sparkles className="h-4 w-4" />
        </motion.div>
        <motion.div
          animate={{ rotate: [0, -18, 0], scale: [0.85, 1.2, 0.85], opacity: [0.6, 1, 0.6] }}
          transition={{ duration: 2.6, delay: 0.7, repeat: Infinity, ease: "easeInOut" }}
          className="absolute right-9 top-4 text-amber-200"
        >
          <Sparkles className="h-3.5 w-3.5" />
        </motion.div>

        {/* Central Bobbing Wax-Sealed Love Envelope */}
        <motion.div
          animate={{ y: [0, -6, 0], rotate: [-1.5, 1.5, -1.5] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
          className="relative flex h-20 w-28 items-center justify-center rounded-2xl border border-[#E5D7C6] bg-[#FAF6F0] shadow-2xl shadow-[#2A0510]/45"
        >
          {/* Envelope Flap Lines */}
          <svg
            viewBox="0 0 112 80"
            className="absolute inset-0 h-full w-full"
            fill="none"
          >
            <path
              d="M4 6 L56 44 L108 6"
              stroke="#DFCFC3"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M4 74 L42 42 M108 74 L70 42"
              stroke="#EADFD5"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>

          {/* Pulsing Burgundy Wax Seal */}
          <motion.div
            animate={{ scale: [1, 1.12, 1] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
            className="relative z-10 flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#881337] to-[#4E1818] shadow-md ring-2 ring-[#FAF6F0]"
          >
            <Heart className="h-4 w-4 fill-rose-200 text-rose-100" />
          </motion.div>
        </motion.div>
      </div>

      <div className="relative z-10 mx-auto max-w-xl px-4">
        <p className="font-script text-2xl text-rose-100 sm:text-3xl">
          Here&apos;s to more chapters together... ♡
        </p>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/create"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-rose-300/40 bg-white/10 px-6 py-2 text-xs font-bold text-white backdrop-blur-md transition-all hover:scale-105 hover:bg-white/20"
          >
            <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
            Made with LoveLink — Create Yours ›
          </Link>
        </div>
      </div>
    </footer>
  );
}
