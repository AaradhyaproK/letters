"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Heart,
  Infinity as InfinityIcon,
  MessageCircleHeart,
  Smile,
} from "lucide-react";
import {
  HeartSwirlSvg,
  MemorySlideshow,
  PolaroidLoveNote,
  StoryStatsBar,
} from "@/components/surprise/StoryChrome";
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

  const scrollByCard = (dir: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.min(el.clientWidth * 0.8, 340);
    el.scrollBy({
      left: dir === "left" ? -step : step,
      behavior: "smooth",
    });
  };

  return (
    <div className="space-y-8">
      {/* Chapter 1 Storybook Card */}
      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative rounded-[2rem] border p-5 shadow-2xl sm:p-8 ${
          nightMode
            ? "border-rose-900/60 bg-[#2a1224]/90 text-rose-50"
            : "border-rose-100 bg-white/95 text-rose-950 shadow-rose-500/10"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-700">
            <BookOpen className="h-3.5 w-3.5" />
            Chapter 1
          </span>
          <span className="font-script text-lg text-rose-500">
            And it all started here... ♡
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-2xl font-bold sm:text-3xl">
            The Day Our Story Began
          </h2>
          <HeartSwirlSvg className="h-6 w-20 text-rose-400" />
        </div>

        {/* 2-Column Split: Milestones + Photo Slideshow */}
        <div className="mt-6 grid items-center gap-7 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="relative space-y-5">
              <div
                aria-hidden="true"
                className="absolute bottom-5 left-5 top-5 w-px bg-rose-200"
              />
              {CHAPTER_MILESTONES.map((m, idx) => {
                const Icon = m.icon;
                const custom = website.extraData?.milestones?.[idx];
                return (
                  <div
                    key={m.title + idx}
                    className="relative flex items-center gap-3.5"
                  >
                    <span className="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-600 shadow-sm">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-sm font-bold">
                        {custom?.title || m.title}
                      </h3>
                      <p
                        className={`text-xs ${
                          nightMode ? "text-rose-200/70" : "text-rose-950/60"
                        }`}
                      >
                        {custom?.subtitle || m.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {website.photos.length > 0 && (
              <a
                href="#memory-strip"
                className="mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-r from-rose-600 to-pink-600 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-rose-500/25 transition-transform hover:scale-[1.03]"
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
      </motion.section>

      {/* Horizontal Scrollable Memory Cards */}
      {website.photos.length > 0 && (
        <section
          id="memory-strip"
          className={`rounded-[2rem] border p-5 shadow-xl sm:p-7 ${
            nightMode
              ? "border-rose-900/60 bg-[#2a1224]/90 text-rose-50"
              : "border-rose-100 bg-white/95 text-rose-950 shadow-rose-500/5"
          }`}
        >
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-extrabold uppercase tracking-widest text-rose-500">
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
                className="flex h-10 w-10 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollByCard("right")}
                aria-label="Scroll memories right"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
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
                    : "border-rose-100 bg-rose-50/40"
                }`}
              >
                <div className="flex items-center justify-between pb-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-500">
                    <Heart className="h-3 w-3 fill-rose-500" />
                    Memory #{idx + 1}
                  </span>
                  {idx === activeCard && (
                    <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                  )}
                </div>
                <div className="overflow-hidden rounded-xl bg-rose-100">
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
