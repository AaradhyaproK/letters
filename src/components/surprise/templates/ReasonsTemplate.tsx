"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Heart } from "lucide-react";
import {
  HeartSwirlSvg,
  PolaroidLoveNote,
  StoryStatsBar,
} from "@/components/surprise/StoryChrome";
import { WebsiteData } from "@/types/website";

const DEFAULT_REASONS = [
  "The way your smile lights up my worst days instantly.",
  "How you make even ordinary errands feel like an adventure.",
  "Your kindness, warmth, and the way you care so deeply.",
  "Every late-night conversation where time just disappears.",
  "Because life is simply better with you in it.",
];

export function ReasonsTemplate({
  website,
  nightMode = false,
}: {
  website: WebsiteData;
  nightMode?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const reasons =
    website.extraData?.reasons && website.extraData.reasons.length > 0
      ? website.extraData.reasons
      : DEFAULT_REASONS;
  const currentReason = reasons[index % reasons.length];
  const currentPhoto =
    website.photos.length > 0
      ? website.photos[index % website.photos.length]
      : null;

  const nextReason = () => {
    setIndex((prev) => (prev + 1) % reasons.length);
  };

  return (
    <div className="space-y-8">
      <section
        className={`rounded-[2rem] border p-5 shadow-2xl sm:p-8 ${
          nightMode
            ? "border-rose-900/60 bg-[#2a1224]/90 text-rose-50"
            : "border-rose-100 bg-white/95 text-rose-950 shadow-rose-500/10"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-rose-700">
            <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
            Reasons I Love You
          </span>
          <span className="font-script text-lg text-rose-500">
            Just a few of a million... ♡
          </span>
        </div>

        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h2 className="font-serif text-2xl font-bold sm:text-3xl">
            Why I Adore You, {website.names.partner}
          </h2>
          <HeartSwirlSvg className="h-6 w-20 text-rose-400" />
        </div>

        <div className="mx-auto mt-6 max-w-md">
          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, rotate: -2, scale: 0.96 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 2, scale: 0.96 }}
              transition={{ duration: 0.25 }}
              className={`overflow-hidden rounded-3xl border-2 shadow-xl ${
                nightMode
                  ? "border-rose-800 bg-[#35172e]"
                  : "border-rose-200 bg-rose-50/40"
              }`}
            >
              {currentPhoto && (
                <div className="aspect-[16/10] w-full overflow-hidden bg-rose-100">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={currentPhoto}
                    alt={`Reason ${index + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="p-6 text-center">
                <span className="text-xs font-bold uppercase tracking-widest text-rose-500">
                  Reason #{index + 1} of {reasons.length}
                </span>
                <p className="mt-3 font-serif text-xl font-bold">
                  &ldquo;{currentReason}&rdquo;
                </p>

                <button
                  type="button"
                  onClick={nextReason}
                  className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-romantic px-6 py-3 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition-transform active:scale-95"
                >
                  Next Reason
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <StoryStatsBar website={website} nightMode={nightMode} />
      <PolaroidLoveNote website={website} nightMode={nightMode} />
    </div>
  );
}
