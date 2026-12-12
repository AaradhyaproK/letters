"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Gem, Gift, Heart, MailOpen, RotateCcw, X } from "lucide-react";

export function HeroPhonePreview() {
  const [opened, setOpened] = useState(false);
  const [saidYes, setSaidYes] = useState(false);
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });

  const dodgeNo = () => {
    setNoPos({
      x: Math.round((Math.random() - 0.5) * 110),
      y: Math.round((Math.random() - 0.5) * 60),
    });
  };

  const triggerConfetti = async () => {
    try {
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 70,
        spread: 65,
        origin: { y: 0.6 },
        colors: ["#f43f5e", "#ec4899", "#a855f7", "#fde047"],
      });
    } catch {
      // ignore
    }
  };

  return (
    <div className="mx-auto w-full max-w-[300px]">
      {/* Interactive Phone Frame */}
      <div className="relative overflow-hidden rounded-[2.6rem] border-[6px] border-rose-950 bg-[#2b0718] shadow-[0_25px_65px_rgba(225,29,72,0.28)]">
        {/* Dynamic Island Notch */}
        <div className="mx-auto mt-2.5 h-4 w-20 rounded-full bg-black/80" />

        <div className="relative flex min-h-[410px] flex-col justify-center p-4">
          {/* Backdrop */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/romantic-heartlit-rose-proposal.png"
            alt="Interactive LoveLink preview"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-70"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2b0718]/65 via-[#4b0e26]/55 to-[#240614]/85" />

          <AnimatePresence mode="wait">
            {!opened ? (
              <motion.button
                key="closed"
                type="button"
                onClick={() => {
                  setOpened(true);
                  triggerConfetti();
                }}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="relative z-10 mt-4 rounded-3xl border border-white/80 bg-gradient-to-b from-[#fff7f9] to-[#ffe1e8] px-4 pb-5 pt-8 text-center text-rose-950 shadow-xl"
              >
                <span className="absolute -top-5 left-1/2 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-purple-600 text-white shadow ring-2 ring-white">
                  <MailOpen className="h-4 w-4" />
                </span>

                <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-rose-700 shadow-xs">
                  <Gift className="h-3 w-3 text-rose-500" />
                  Tap to Try Demo
                </span>

                <p className="mt-2.5 font-script text-3xl font-bold text-rose-950">
                  Hey Priya{" "}
                  <Heart className="inline h-4 w-4 fill-rose-500 text-rose-500" />
                </p>
                <p className="mt-1 font-serif text-xs text-rose-950/75">
                  Aarav sent you a surprise...
                </p>

                <span className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-purple-600 px-3 py-2 text-xs font-bold text-white shadow">
                  Tap to Open ›
                </span>
              </motion.button>
            ) : (
              <motion.div
                key="opened"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative z-10 rounded-3xl border border-white/80 bg-white/95 p-4 text-center text-rose-950 shadow-xl"
              >
                <button
                  type="button"
                  onClick={() => {
                    setOpened(false);
                    setSaidYes(false);
                    setNoPos({ x: 0, y: 0 });
                  }}
                  aria-label="Reset preview"
                  className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-rose-100 text-rose-700 hover:bg-rose-200"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>

                {!saidYes ? (
                  <>
                    <p className="font-script text-2xl font-bold text-rose-700">
                      Will You Marry Me?
                    </p>
                    <p className="mt-1 font-serif text-[11px] italic text-rose-950/75">
                      Try tapping &ldquo;Maybe...?&rdquo; below 😉
                    </p>

                    <div className="relative mt-4 flex min-h-[84px] flex-col items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setSaidYes(true);
                          triggerConfetti();
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-rose-600 to-pink-600 px-5 py-2 text-xs font-bold text-white shadow-md"
                      >
                        <Gem className="h-3.5 w-3.5" />
                        Yes, I Do! ♡
                      </button>

                      <motion.button
                        type="button"
                        animate={{ x: noPos.x, y: noPos.y }}
                        transition={{ type: "spring", stiffness: 360, damping: 18 }}
                        onMouseEnter={dodgeNo}
                        onPointerEnter={dodgeNo}
                        onTouchStart={dodgeNo}
                        onClick={dodgeNo}
                        className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-4 py-1.5 text-[11px] font-semibold text-rose-800"
                      >
                        <X className="h-3 w-3" />
                        Maybe...?
                      </motion.button>
                    </div>
                  </>
                ) : (
                  <div className="py-4">
                    <Heart className="mx-auto h-8 w-8 fill-rose-500 text-rose-500" />
                    <p className="mt-2 font-serif text-lg font-bold text-rose-950">
                      She Said YES!
                    </p>
                    <p className="mt-1 text-[11px] text-rose-950/70">
                      Create yours in 2 mins for ₹49
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
