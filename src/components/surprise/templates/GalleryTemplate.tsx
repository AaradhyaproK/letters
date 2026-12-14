"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookOpen,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  LayoutGrid,
  Maximize2,
  Pause,
  Play,
  Sparkles,
  X,
} from "lucide-react";
import {
  HeartSwirlSvg,
  PolaroidLoveNote,
  StoryStatsBar,
} from "@/components/surprise/StoryChrome";
import { downloadFullAlbumCard } from "@/lib/download-book-card";
import { WebsiteData } from "@/types/website";

const MEMORY_NOTES = [
  "A moment I never want to fade from memory.",
  "My favourite smile in the entire world.",
  "Every second with you feels like magic.",
  "Captured forever in our little museum.",
  "Just two hearts living our best chapter.",
  "Still my favourite photo of us.",
];

export function GalleryTemplate({
  website,
  nightMode = false,
}: {
  website: WebsiteData;
  nightMode?: boolean;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const [viewMode, setViewMode] = useState<"album" | "polaroid" | "slideshow">(
    "album"
  );
  const [albumPage, setAlbumPage] = useState(0);
  const [turnDirection, setTurnDirection] = useState<1 | -1>(1);
  const [flipLeafKey, setFlipLeafKey] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [downloadingCard, setDownloadingCard] = useState(false);
  const [downloadedCard, setDownloadedCard] = useState(false);

  const photos = website.photos;

  useEffect(() => {
    if (viewMode !== "slideshow" || !autoPlay || photos.length <= 1) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % photos.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [viewMode, autoPlay, photos.length]);

  useEffect(() => {
    if (selectedIdx === null || !autoPlay || photos.length <= 1) return;
    const timer = setInterval(() => {
      setSelectedIdx((prev) =>
        prev === null ? null : (prev + 1) % photos.length
      );
    }, 3600);
    return () => clearInterval(timer);
  }, [selectedIdx, autoPlay, photos.length]);

  const openLightbox = (idx: number) => {
    setSelectedIdx(idx);
    dialogRef.current?.showModal();
  };

  const closeLightbox = () => {
    dialogRef.current?.close();
    setSelectedIdx(null);
  };

  const scrollByCard = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.min(el.clientWidth * 0.8, 320);
    el.scrollBy({ left: dir === "left" ? -step : step, behavior: "smooth" });
  };

  const getNoteFor = (idx: number) =>
    website.extraData?.photoNotes?.[idx]?.trim() ||
    MEMORY_NOTES[idx % MEMORY_NOTES.length];

  const currentSlidePhoto =
    photos.length > 0 ? photos[slideIdx % photos.length] : null;

  return (
    <div className="space-y-8">
      <section
        className={`overflow-hidden rounded-[2rem] border p-5 shadow-2xl sm:p-8 ${
          nightMode
            ? "border-rose-900/60 bg-[#2a1224]/95 text-rose-50"
            : "border-rose-100 bg-white/95 text-rose-950 shadow-rose-500/10"
        }`}
      >
        {/* Header + Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4E1818]/10 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#5E1423]">
            <Camera className="h-3.5 w-3.5" />
            Our Polaroid Museum
          </span>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full border border-[#DFCFC3] bg-[#FAF6F0] p-1">
              <button
                type="button"
                onClick={() => setViewMode("album")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                  viewMode === "album"
                    ? "bg-gradient-romantic text-[#FAF6F0] shadow-sm"
                    : "text-[#4E1818] hover:text-[#7A1830]"
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" />
                Album
              </button>
              <button
                type="button"
                onClick={() => setViewMode("polaroid")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                  viewMode === "polaroid"
                    ? "bg-gradient-romantic text-[#FAF6F0] shadow-sm"
                    : "text-[#4E1818] hover:text-[#7A1830]"
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Polaroids
              </button>
              <button
                type="button"
                onClick={() => setViewMode("slideshow")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                  viewMode === "slideshow"
                    ? "bg-gradient-romantic text-[#FAF6F0] shadow-sm"
                    : "text-[#4E1818] hover:text-[#7A1830]"
                }`}
              >
                <Play className="h-3.5 w-3.5" />
                Slideshow
              </button>
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-serif text-2xl font-bold sm:text-3xl">
              Framed Memories Together
            </h2>
            <HeartSwirlSvg className="h-6 w-20 text-rose-400" />
          </div>

          {viewMode === "polaroid" && photos.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollByCard("left")}
                aria-label="Scroll gallery left"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCard("right")}
                aria-label="Scroll gallery right"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Mode 0: Luxury Interactive Flip-Page Photo Album (Edge-to-edge seamless) */}
        {viewMode === "album" && photos.length > 0 && (
          <div className="relative -mx-5 -mb-5 mt-5 overflow-hidden rounded-b-[2rem] bg-gradient-to-br from-[#4F101A] via-[#6B1523] to-[#360911] px-4 py-8 text-[#FAF6F0] sm:-mx-8 sm:-mb-8 sm:mt-6 sm:px-8 sm:py-10">
            {/* Floating Golden Sparkles */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              {[
                { left: "10%", top: "18%", delay: 0 },
                { left: "88%", top: "16%", delay: 0.9 },
                { left: "16%", top: "82%", delay: 1.4 },
                { left: "85%", top: "78%", delay: 0.5 },
              ].map((s, i) => (
                <motion.span
                  key={i}
                  animate={{ opacity: [0.2, 0.85, 0.2], y: [-5, 5, -5] }}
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

            <div className="relative z-10 text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-200">
                <Sparkles className="h-3 w-3" />
                Tap Any Photo to Expand
              </span>
              <p className="mt-2 font-script text-2xl text-rose-100 sm:text-3xl">
                {website.names.sender} &amp; {website.names.partner}&apos;s Photo
                Album
              </p>
            </div>

            {/* Open Cotton-Paper Album Spread with Stacked Pages & Right-Side Turning Leaf */}
            <div
              className="relative z-10 mx-auto mt-6 max-w-3xl px-2"
              style={{ perspective: "2000px" }}
            >
              <div className="relative">
                {/* Stacked Book Pages Thickness (Left & Right Edges) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-2 -inset-x-2 rounded-2xl border border-[#D8C7B4] bg-[#E5D7C6] shadow-md"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-1 -inset-x-1 rounded-2xl border border-[#DFCFC3] bg-[#EFE6D7] shadow-md"
                />

                <div className="relative overflow-visible rounded-2xl border border-[#E5D7C6] bg-[#F7F1E6] text-[#2A1118] shadow-[0_28px_65px_rgba(0,0,0,0.5)]">
                {/* Base Open 2-Page Spread */}
                <div className="relative grid md:grid-cols-2">
                  {/* Center Book Spine Shadow on Desktop */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-1/2 z-10 hidden w-8 -translate-x-1/2 bg-gradient-to-r from-transparent via-black/15 to-transparent md:block"
                  />

                  {[0, 1].map((offset) => {
                    const photoIdx = (albumPage + offset) % photos.length;
                    const showSecondPlaceholder =
                      offset === 1 && photos.length < 2;

                    return (
                      <div
                        key={offset}
                        className={`flex flex-col items-center justify-center p-5 sm:p-7 ${
                          offset === 1 ? "hidden md:flex" : "flex"
                        }`}
                      >
                        {showSecondPlaceholder ? (
                          <div className="flex flex-col items-center justify-center text-center">
                            <p className="font-script text-2xl text-[#7A1830]">
                              For {website.names.partner},
                            </p>
                            <p className="mt-2 max-w-[220px] font-serif text-sm italic leading-relaxed text-[#2A1118]/80">
                              &ldquo;
                              {website.message.trim().slice(0, 95) ||
                                "Every single photograph holds a piece of my heart."}
                              &rdquo;
                            </p>
                            <Heart className="mt-3 h-5 w-5 fill-[#9E1E2B] text-[#9E1E2B]" />
                            <p className="mt-2 font-script text-xl text-[#7A1830]">
                              — {website.names.sender}
                            </p>
                          </div>
                        ) : (
                          <motion.button
                            type="button"
                            onClick={() => openLightbox(photoIdx)}
                            whileHover={{ scale: 1.03, rotate: 0 }}
                            whileTap={{ scale: 0.98 }}
                            className={`group w-full max-w-[260px] rounded-lg border border-[#E6DAC8] bg-white p-2.5 pb-5 text-center shadow-lg transition-transform ${
                              offset === 0 ? "-rotate-1" : "rotate-1"
                            }`}
                          >
                            <div className="relative aspect-[4/4] w-full overflow-hidden rounded-sm bg-[#EDE3D5]">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={photos[photoIdx]}
                                alt={`Album memory ${photoIdx + 1}`}
                                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                              />
                            </div>
                            <p className="mt-3 font-script text-xl font-bold text-[#7A1830]">
                              Memory #{photoIdx + 1} ♡
                            </p>
                            <p className="mt-0.5 line-clamp-2 font-serif text-xs italic text-[#2A1118]/75">
                              &ldquo;{getNoteFor(photoIdx)}&rdquo;
                            </p>
                          </motion.button>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Physical Right-Side Turning Page Leaf (flips around center spine!) */}
                <AnimatePresence>
                  {flipLeafKey > 0 && (
                    <motion.div
                      key={flipLeafKey}
                      initial={{
                        rotateY: turnDirection > 0 ? 0 : -178,
                        opacity: 1,
                      }}
                      animate={{
                        rotateY: turnDirection > 0 ? -178 : 0,
                        opacity: [1, 1, 0],
                      }}
                      transition={{
                        duration: 0.65,
                        ease: [0.45, 0.05, 0.25, 1],
                        opacity: { times: [0, 0.85, 1], duration: 0.65 },
                      }}
                      style={{
                        transformOrigin: "left center",
                        transformStyle: "preserve-3d",
                      }}
                      className="pointer-events-none absolute inset-y-0 right-0 z-30 w-full rounded-r-2xl border-l border-[#DFCFC3] bg-gradient-to-l from-[#EFE6D7] via-[#F7F1E6] to-[#FAF6EE] shadow-[-16px_12px_36px_rgba(0,0,0,0.28)] md:w-1/2"
                    >
                      {/* Page Curl Corner Highlight */}
                      <div className="absolute inset-0 rounded-r-2xl bg-gradient-to-br from-white/50 via-transparent to-black/10" />
                    </motion.div>
                  )}
                </AnimatePresence>
                </div>
              </div>

              {/* Album Navigation Controls — Single Clean Row */}
              {photos.length > 1 && (
                <div className="mt-7 flex items-center justify-between gap-2 sm:justify-center sm:gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setTurnDirection(-1);
                      setFlipLeafKey((k) => k + 1);
                      setAlbumPage(
                        (prev) => (prev - 1 + photos.length) % photos.length
                      );
                    }}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-amber-200/45 bg-[#360911]/85 px-3.5 py-2 text-xs font-bold text-[#FAF6F0] shadow-md outline-none transition-colors hover:bg-[#360911] focus-visible:ring-2 focus-visible:ring-amber-200 sm:min-h-[42px] sm:px-4"
                  >
                    <ChevronLeft className="h-4 w-4 shrink-0" />
                    <span>Prev</span>
                    <span className="hidden sm:inline">Page</span>
                  </button>

                  <div className="flex flex-wrap items-center justify-center gap-1.5 px-1">
                    {photos.map((_, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setTurnDirection(i >= albumPage ? 1 : -1);
                          setFlipLeafKey((k) => k + 1);
                          setAlbumPage(i);
                        }}
                        aria-label={`Open album page ${i + 1}`}
                        className={`h-2 rounded-full outline-none transition-all ${
                          i === albumPage
                            ? "w-5 bg-amber-200 sm:w-6"
                            : "w-2 bg-white/35 hover:bg-white/65"
                        }`}
                      />
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setTurnDirection(1);
                      setFlipLeafKey((k) => k + 1);
                      setAlbumPage((prev) => (prev + 1) % photos.length);
                    }}
                    className="inline-flex min-h-[40px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#FAF6F0] px-3.5 py-2 text-xs font-bold text-[#4E1818] shadow-lg outline-none transition-transform hover:scale-[1.03] hover:bg-white focus-visible:ring-2 focus-visible:ring-amber-200 active:scale-95 sm:min-h-[42px] sm:px-5"
                  >
                    <span>Turn Page</span>
                    <ChevronRight className="h-4 w-4 shrink-0" />
                  </button>
                </div>
              )}

              {/* Download Album Keepsake Card */}
              <div className="mt-5 flex flex-col items-center gap-2.5">
                <button
                  type="button"
                  disabled={downloadingCard}
                  onClick={async () => {
                    setDownloadingCard(true);
                    try {
                      await downloadFullAlbumCard({
                        slug: website.slug,
                        partnerName: website.names.partner,
                        senderName: website.names.sender,
                        personalNote: website.message,
                        items: photos.map((photo, idx) => ({
                          photo,
                          thought: getNoteFor(idx),
                        })),
                      });
                      setDownloadedCard(true);
                      setTimeout(() => setDownloadedCard(false), 2500);
                    } finally {
                      setDownloadingCard(false);
                    }
                  }}
                  className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full border border-amber-200/45 bg-[#360911]/85 px-5 py-2 text-xs font-bold text-[#FAF6F0] shadow-md transition-colors hover:bg-[#360911] disabled:opacity-60"
                >
                  {downloadedCard ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-300" />
                      Album Keepsake Downloaded!
                    </>
                  ) : (
                    <>
                      <Download className="h-4 w-4" />
                      {downloadingCard
                        ? "Generating Full Album Card..."
                        : "Download Full Album Card (PNG)"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mode 1: Horizontal Hanging Polaroid Strip on Fairy-Light String */}
        {viewMode === "polaroid" && photos.length > 0 && (
          <div className="relative mt-6 pt-6">
            {/* Glowing Fairy-Light String */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 top-2 h-6 overflow-hidden"
            >
              <svg
                viewBox="0 0 1200 32"
                preserveAspectRatio="none"
                className="h-full w-full"
              >
                <path
                  d="M0,10 Q150,26 300,12 T600,14 T900,12 T1200,14"
                  fill="none"
                  stroke="#d97706"
                  strokeWidth="1.5"
                  opacity="0.55"
                />
              </svg>
              <div className="absolute inset-x-4 top-1 flex justify-between">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span
                    key={i}
                    className="h-2.5 w-2.5 rounded-full bg-amber-300 shadow-[0_0_10px_#fbbf24]"
                  />
                ))}
              </div>
            </div>

            <div
              ref={scrollRef}
              className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-5 pt-3 [scrollbar-color:#fda4af_transparent] [scrollbar-width:thin]"
            >
              {photos.map((photo, idx) => {
                const tilt = idx % 2 === 0 ? "-rotate-2" : "rotate-2";
                return (
                  <motion.button
                    key={photo + idx}
                    type="button"
                    onClick={() => openLightbox(idx)}
                    whileHover={{ scale: 1.03, rotate: 0, y: -4 }}
                    className={`relative mt-2 w-[230px] shrink-0 snap-start rounded-2xl border border-rose-100 bg-white p-2.5 pb-4 text-left text-rose-950 shadow-[0_14px_30px_rgba(244,63,94,0.14)] transition-transform sm:w-[255px] ${tilt}`}
                  >
                    {/* Wooden Clothespin Clip */}
                    <span
                      aria-hidden="true"
                      className="absolute -top-4 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center"
                    >
                      <span className="h-5 w-2.5 rounded-sm border border-amber-700/40 bg-gradient-to-b from-amber-300 to-amber-500 shadow-sm" />
                      <span className="-mt-1 h-1.5 w-3.5 rounded-full bg-amber-800/40" />
                    </span>

                    <div className="overflow-hidden rounded-xl bg-rose-50">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo}
                        alt={`Gallery memory ${idx + 1}`}
                        loading={idx < 3 ? "eager" : "lazy"}
                        className="aspect-square w-full object-cover"
                      />
                    </div>
                    <p className="mt-2.5 text-center font-script text-lg font-bold text-rose-700">
                      Memory #{idx + 1} ♡
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-center font-serif text-xs italic text-rose-950/70">
                      &ldquo;{getNoteFor(idx)}&rdquo;
                    </p>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {/* Mode 2: Full Slideshow with All Image Notes */}
        {viewMode === "slideshow" && currentSlidePhoto && (
          <div className="mt-6 space-y-5">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-rose-950 shadow-2xl">
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentSlidePhoto}
                  src={currentSlidePhoto}
                  alt={`Slide ${slideIdx + 1}`}
                  initial={{ opacity: 0.3, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.3 }}
                  transition={{ duration: 0.55 }}
                  className="h-full w-full object-cover"
                />
              </AnimatePresence>

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15" />

              {/* Prev / Next Arrows */}
              <button
                type="button"
                aria-label="Previous photo"
                onClick={() =>
                  setSlideIdx((prev) => (prev - 1 + photos.length) % photos.length)
                }
                className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md hover:bg-black/70"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={() => setSlideIdx((prev) => (prev + 1) % photos.length)}
                className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-md hover:bg-black/70"
              >
                <ChevronRight className="h-5 w-5" />
              </button>

              {/* Caption / Note Overlay */}
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4 text-white">
                <div>
                  <span className="rounded-full bg-rose-500/85 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                    Memory {slideIdx + 1} of {photos.length}
                  </span>
                  <p className="mt-1.5 font-serif text-base italic sm:text-xl">
                    &ldquo;{getNoteFor(slideIdx)}&rdquo;
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAutoPlay((v) => !v)}
                    aria-label={autoPlay ? "Pause slideshow" : "Play slideshow"}
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md hover:bg-white/30"
                  >
                    {autoPlay ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4 translate-x-0.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openLightbox(slideIdx)}
                    aria-label="Fullscreen view"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md hover:bg-white/30"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Thumbnail & Note Selector */}
            <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-color:#fda4af_transparent] [scrollbar-width:thin]">
              {photos.map((photo, idx) => {
                const active = idx === slideIdx % photos.length;
                return (
                  <button
                    key={photo + idx}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    className={`flex w-44 shrink-0 snap-start items-center gap-2.5 rounded-2xl border p-2 text-left transition-all ${
                      active
                        ? "border-rose-500 bg-rose-50 shadow-md"
                        : nightMode
                        ? "border-rose-900/60 bg-[#35172e]"
                        : "border-rose-100 bg-white"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo}
                      alt={`Thumbnail ${idx + 1}`}
                      className="h-12 w-12 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <p className="text-[11px] font-bold text-rose-600">
                        Memory #{idx + 1}
                      </p>
                      <p className="line-clamp-2 text-[10px] opacity-75">
                        {getNoteFor(idx)}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      <StoryStatsBar website={website} nightMode={nightMode} />
      <PolaroidLoveNote website={website} nightMode={nightMode} />

      {/* Native Lightbox Dialog with Auto-Play Slideshow & Image Note */}
      <dialog
        ref={dialogRef}
        aria-label="Photo preview"
        onClick={(e) => {
          if (e.target === dialogRef.current) closeLightbox();
        }}
        className="w-[92vw] max-w-2xl rounded-3xl border border-rose-200 bg-white p-4 shadow-2xl outline-none"
      >
        {selectedIdx !== null && photos[selectedIdx] && (
          <div className="relative">
            <div className="absolute right-2 top-2 z-10 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setAutoPlay((v) => !v)}
                aria-label={autoPlay ? "Pause slideshow" : "Play slideshow"}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black"
              >
                {autoPlay ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4 translate-x-0.5" />
                )}
              </button>
              <button
                type="button"
                onClick={closeLightbox}
                aria-label="Close photo preview"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative overflow-hidden rounded-2xl bg-rose-50">
              <AnimatePresence mode="wait">
                <motion.img
                  key={photos[selectedIdx]}
                  src={photos[selectedIdx]}
                  alt={`Memory ${selectedIdx + 1}`}
                  initial={{ opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.35 }}
                  transition={{ duration: 0.4 }}
                  className="max-h-[70vh] w-full object-contain"
                />
              </AnimatePresence>

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    aria-label="Previous photo"
                    onClick={() =>
                      setSelectedIdx(
                        (selectedIdx - 1 + photos.length) % photos.length
                      )
                    }
                    className="absolute left-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/75"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next photo"
                    onClick={() =>
                      setSelectedIdx((selectedIdx + 1) % photos.length)
                    }
                    className="absolute right-2 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/75"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <div className="mt-3 text-center">
              <p className="font-script text-xl font-bold text-rose-700">
                Memory #{selectedIdx + 1} of {photos.length} ♡
              </p>
              <p className="font-serif text-sm italic text-rose-950/80">
                &ldquo;{getNoteFor(selectedIdx)}&rdquo;
              </p>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}
