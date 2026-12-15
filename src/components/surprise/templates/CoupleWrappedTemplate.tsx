"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Download,
  Heart,
  Music,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { DEFAULT_WRAPPED_DATA } from "@/lib/game-presets";
import { WebsiteData } from "@/types/website";

export function CoupleWrappedTemplate({
  website,
  previewMode = false,
  isDemo = false,
}: {
  website: WebsiteData;
  previewMode?: boolean;
  isDemo?: boolean;
}) {
  const wrapped = website.extraData?.wrappedData || DEFAULT_WRAPPED_DATA;
  const coverImage =
    wrapped.coverImage ||
    website.photos?.[0] ||
    "/images/couple-wrapped-art.webp";
  const extraSlides = wrapped.extraSlides || [];
  const start = new Date(wrapped.startDate || "2024-02-14");
  const daysTogether = Math.max(
    1,
    Math.floor((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24))
  );

  const [slide, setSlide] = useState(0);
  const totalSlides = 4 + extraSlides.length;
  const summarySlideIdx = totalSlides - 1;

  const handleDownloadWrappedCard = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const loadImg = (src: string) =>
      new Promise<HTMLImageElement | null>((resolve) => {
        const i = new Image();
        i.crossOrigin = "anonymous";
        i.onload = () => resolve(i);
        i.onerror = () => resolve(null);
        i.src = src;
      });

    const [bgImg, artImg] = await Promise.all([
      loadImg("/images/quiz-score-backdrop.webp"),
      loadImg(coverImage),
    ]);

    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, 1080, 1920);
      ctx.fillStyle = "rgba(28, 5, 11, 0.25)";
      ctx.fillRect(0, 0, 1080, 1920);
    } else {
      ctx.fillStyle = "#3A0D16";
      ctx.fillRect(0, 0, 1080, 1920);
    }

    ctx.strokeStyle = "rgba(229, 190, 103, 0.78)";
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, 984, 1824);

    ctx.fillStyle = "#F3DCA4";
    ctx.font = "bold 28px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("OUR COUPLE WRAPPED", 540, 185);

    ctx.fillStyle = "#FAF6F0";
    ctx.font = "bold 76px Georgia, serif";
    ctx.fillText(
      `${website.names.sender} ♥ ${website.names.partner}`,
      540,
      295
    );

    // Circular couple artwork medallion
    if (artImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(540, 520, 165, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(artImg, 375, 355, 330, 330);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(540, 520, 165, 0, Math.PI * 2);
      ctx.lineWidth = 6;
      ctx.strokeStyle = "#F2CA7E";
      ctx.stroke();
    }

    ctx.fillStyle = "#F2CA7E";
    ctx.font = "bold 132px Georgia, serif";
    ctx.fillText(`${daysTogether.toLocaleString("en-IN")}`, 540, 845);
    ctx.fillStyle = "#FAF6F0";
    ctx.font = "600 34px sans-serif";
    ctx.fillText("DAYS TOGETHER & COUNTING", 540, 910);

    ctx.fillStyle = "#F3DCA4";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("OUR VIBE", 540, 1060);
    ctx.fillStyle = "#FAF6F0";
    ctx.font = "bold 42px Georgia, serif";
    ctx.fillText(wrapped.vibeTitle, 540, 1125);

    ctx.fillStyle = "#F3DCA4";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("OUR SONG", 540, 1265);
    ctx.fillStyle = "#FAF6F0";
    ctx.font = "italic 34px Georgia, serif";
    ctx.fillText(wrapped.ourSong, 540, 1325);

    ctx.fillStyle = "#F3DCA4";
    ctx.font = "bold 26px sans-serif";
    ctx.fillText("INSIDE JOKE", 540, 1460);
    ctx.fillStyle = "#FAF6F0";
    ctx.font = "30px sans-serif";
    ctx.fillText(wrapped.insideJoke.slice(0, 58), 540, 1520);

    ctx.fillStyle = "#F3DCA4";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText("Make yours at lovelink.in/games • Just ₹9", 540, 1775);

    const a = document.createElement("a");
    a.download = `${website.names.sender}-${website.names.partner}-couple-wrapped.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden bg-[#2B0710] px-5 pb-8 pt-5 text-[#FAF6F0] ${
        previewMode ? "min-h-full" : "min-h-screen"
      }`}
    >
      {/* Edge-to-edge romantic backdrop (absolute so it stays inside preview modal too) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/quiz-score-backdrop.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2B0710]/30 via-[#2B0710]/45 to-[#2B0710]/80"
      />

      {/* TOP: Instagram-Story style progress lines pinned to top */}
      <div className="relative z-10 mx-auto w-full max-w-md pt-1">
        <div className="grid grid-cols-4 gap-2">
          {Array.from({ length: totalSlides }).map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSlide(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i <= slide ? "bg-[#F2CA7E] shadow-[0_0_8px_rgba(242,202,126,0.6)]" : "bg-white/25"
              }`}
            />
          ))}
        </div>
      </div>

      {/* CENTER: Story Slide Content */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-md py-6 text-center">
        <AnimatePresence mode="wait">
          {slide === 0 && (
            <motion.div
              key="s0"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="space-y-4"
            >
              {/* Romantic Couple Illustration / Custom Photo Medallion */}
              <div className="mx-auto h-36 w-36 overflow-hidden rounded-full border-2 border-[#F2CA7E] shadow-[0_0_32px_rgba(242,202,126,0.3)] sm:h-44 sm:w-44">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverImage}
                  alt={`${website.names.sender} and ${website.names.partner}`}
                  width={360}
                  height={360}
                  className="h-full w-full object-cover"
                />
              </div>

              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F3DCA4]">
                Our Couple Wrapped
              </p>
              <h1 className="flex flex-wrap items-center justify-center gap-2 font-serif text-3xl font-bold sm:text-4xl">
                <span>{website.names.sender}</span>
                <Heart className="h-6 w-6 fill-[#E5BE67] text-[#E5BE67]" />
                <span>{website.names.partner}</span>
              </h1>
              <div className="pt-2">
                <p className="font-serif text-5xl font-extrabold text-[#F2CA7E] sm:text-6xl">
                  {daysTogether.toLocaleString("en-IN")}
                </p>
                <p className="mt-1.5 text-xs font-bold uppercase tracking-widest text-[#FAF6F0]/85">
                  Days Together &amp; Counting
                </p>
              </div>
            </motion.div>
          )}

          {slide === 1 && (
            <motion.div
              key="s1"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="space-y-5"
            >
              <Sparkles className="mx-auto h-10 w-10 text-[#F3D18A]" />
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F3DCA4]">
                Our Signature Vibe
              </p>
              <h2 className="font-serif text-3xl font-bold text-white">
                {wrapped.vibeTitle}
              </h2>
              <div className="border-y border-[#D4AF37]/35 py-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#F3DCA4]">
                  Inside Joke
                </p>
                <p className="mt-1.5 font-serif text-base italic text-[#FAF6F0]/90">
                  &ldquo;{wrapped.insideJoke}&rdquo;
                </p>
              </div>
            </motion.div>
          )}

          {slide === 2 && (
            <motion.div
              key="s2"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="space-y-5"
            >
              <Music className="mx-auto h-10 w-10 text-[#F3D18A]" />
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F3DCA4]">
                Top Core Memories
              </p>
              <div className="space-y-3 text-left">
                {wrapped.topMemories.map((mem, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-[#D4AF37]/30 bg-white/[0.07] p-4"
                  >
                    <span className="text-[11px] font-bold text-[#F2CA7E]">
                      #{i + 1} MEMORY
                    </span>
                    <p className="mt-1 text-sm text-[#FAF6F0]/95">{mem}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#F3DCA4]">
                Our Song: <strong>{wrapped.ourSong}</strong>
              </p>
            </motion.div>
          )}

          {slide >= 3 && slide < summarySlideIdx && (() => {
            const extra = extraSlides[slide - 3];
            if (!extra) return null;
            return (
              <motion.div
                key={extra.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                className="space-y-4"
              >
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F3DCA4]">
                  Special Chapter
                </p>
                {extra.image && (
                  <div className="mx-auto max-h-60 w-full overflow-hidden rounded-2xl border border-[#D4AF37]/45 bg-black/20 shadow-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={extra.image}
                      alt={extra.title}
                      className="h-56 w-full object-contain"
                    />
                  </div>
                )}
                <h2 className="font-serif text-3xl font-bold text-white">
                  {extra.title}
                </h2>
                {extra.subtitle && (
                  <p className="font-serif text-base italic leading-relaxed text-[#FAF6F0]/90">
                    {extra.subtitle}
                  </p>
                )}
              </motion.div>
            );
          })()}

          {slide === summarySlideIdx && (
            <motion.div
              key="summary-slide"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-5"
            >
              <div className="mx-auto h-24 w-24 overflow-hidden rounded-full border-2 border-[#F2CA7E] shadow-lg">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={coverImage}
                  alt=""
                  width={200}
                  height={200}
                  className="h-full w-full object-cover"
                />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F3DCA4]">
                Summary Card Ready
              </p>
              <h2 className="font-serif text-3xl font-bold">
                {website.names.sender} ♥ {website.names.partner}
              </h2>
              <p className="text-4xl font-extrabold text-[#F2CA7E]">
                {daysTogether.toLocaleString("en-IN")} Days
              </p>
              <p className="font-serif text-base italic text-[#FAF6F0]/90">
                {wrapped.vibeTitle}
              </p>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleDownloadWrappedCard}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FCE9B8] to-[#E4AF55] px-5 py-3 text-xs font-extrabold text-[#3A0E17] shadow-lg"
                >
                  <Download className="h-4 w-4" />
                  Download 9:16 Wrapped Card
                </button>
                <button
                  type="button"
                  onClick={() => setSlide(0)}
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-white/10 px-5 py-3 text-xs font-bold text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                  Replay
                </button>
              </div>

              {!previewMode && (
                <Link
                  href="/games/couple-wrapped"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-white/10 px-6 py-2.5 text-xs font-bold text-[#FAF6F0]"
                >
                  <Heart className="h-3.5 w-3.5 text-[#F3D18A]" />
                  Make Yours for ₹9 →
                </Link>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* BOTTOM: Tap to Continue pinned to bottom */}
      <div className="relative z-10 mx-auto w-full max-w-md">
        {slide < totalSlides - 1 && (
          <button
            type="button"
            onClick={() => setSlide((s) => s + 1)}
            className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FCE9B8] to-[#E4AF55] px-6 py-3 text-xs font-extrabold text-[#3A0E17] shadow-lg transition-transform hover:scale-[1.01]"
          >
            Tap to Continue
            <ArrowRight className="h-4 w-4" />
          </button>
        )}
      </div>

      {!previewMode && isDemo && slide < totalSlides - 1 && (
        <div className="pointer-events-none fixed bottom-20 right-5 z-50 hidden sm:block">
          <Link
            href="/games/couple-wrapped"
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#FAF6F0] px-5 py-2.5 text-xs font-bold text-[#4E1818] shadow-xl"
          >
            Make Yours for ₹9 →
          </Link>
        </div>
      )}
    </div>
  );
}
