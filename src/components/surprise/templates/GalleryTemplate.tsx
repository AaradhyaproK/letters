"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Maximize2,
  Pause,
  Play,
  X,
} from "lucide-react";
import {
  HeartSwirlSvg,
  PolaroidLoveNote,
  StoryStatsBar,
} from "@/components/surprise/StoryChrome";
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

  const [viewMode, setViewMode] = useState<"polaroid" | "slideshow">("polaroid");
  const [slideIdx, setSlideIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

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
        className={`rounded-[2rem] border p-5 shadow-2xl sm:p-8 ${
          nightMode
            ? "border-rose-900/60 bg-[#2a1224]/95 text-rose-50"
            : "border-rose-100 bg-white/95 text-rose-950 shadow-rose-500/10"
        }`}
      >
        {/* Header + Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-pink-100 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-pink-700">
            <Camera className="h-3.5 w-3.5" />
            Our Polaroid Museum
          </span>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-full border border-rose-200 bg-rose-50/80 p-1">
              <button
                type="button"
                onClick={() => setViewMode("polaroid")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition-all ${
                  viewMode === "polaroid"
                    ? "bg-gradient-romantic text-white shadow-sm"
                    : "text-rose-800 hover:text-rose-600"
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
                    ? "bg-gradient-romantic text-white shadow-sm"
                    : "text-rose-800 hover:text-rose-600"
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
