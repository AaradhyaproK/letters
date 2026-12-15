"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Download,
  Heart,
  MessageCircle,
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";
import { READYMADE_LIKELY_PROMPTS } from "@/lib/game-presets";
import { LikelyPromptItem, WebsiteData } from "@/types/website";

export function WhosMoreLikelyTemplate({
  website,
  previewMode = false,
  isDemo = false,
}: {
  website: WebsiteData;
  previewMode?: boolean;
  isDemo?: boolean;
}) {
  const prompts: LikelyPromptItem[] =
    website.extraData?.likelyPrompts &&
    website.extraData.likelyPrompts.length > 0
      ? website.extraData.likelyPrompts.slice(0, 15)
      : READYMADE_LIKELY_PROMPTS.slice(0, 5);

  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<"sender" | "partner" | null>(null);
  const [matches, setMatches] = useState(0);
  const [done, setDone] = useState(false);

  const current = prompts[idx];
  const total = prompts.length;
  const percent = total > 0 ? Math.round((matches / total) * 100) : 100;

  const handlePick = async (choice: "sender" | "partner") => {
    if (picked !== null) return;
    setPicked(choice);
    if (choice === current.senderPick) {
      setMatches((m) => m + 1);
      try {
        const confetti = (await import("canvas-confetti")).default;
        confetti({
          particleCount: 40,
          spread: 60,
          origin: { y: 0.7 },
          colors: ["#FCE9B8", "#D4AF37", "#f43f5e"],
        });
      } catch {
        // ignore
      }
    }
  };

  const handleNext = () => {
    if (idx + 1 < total) {
      setIdx((i) => i + 1);
      setPicked(null);
    } else {
      setDone(true);
    }
  };

  const handleDownloadCard = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const img = await new Promise<HTMLImageElement | null>((resolve) => {
      const i = new Image();
      i.crossOrigin = "anonymous";
      i.onload = () => resolve(i);
      i.onerror = () => resolve(null);
      i.src = "/images/quiz-score-backdrop.webp";
    });
    if (img) {
      ctx.drawImage(img, 0, 0, 1080, 1920);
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
    ctx.fillText("WHO'S MORE LIKELY TO?", 540, 230);

    ctx.fillStyle = "#FAF6F0";
    ctx.font = "bold 76px Georgia, serif";
    ctx.fillText(
      `${website.names.sender} ♥ ${website.names.partner}`,
      540,
      360
    );

    ctx.beginPath();
    ctx.arc(540, 720, 220, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(28, 4, 10, 0.45)";
    ctx.fill();
    ctx.lineWidth = 18;
    ctx.strokeStyle = "#F2CA7E";
    ctx.stroke();

    ctx.fillStyle = "#FAF6F0";
    ctx.font = "bold 148px Georgia, serif";
    ctx.fillText(`${percent}%`, 540, 755);

    ctx.fillStyle = "#F3DCA4";
    ctx.font = "600 32px sans-serif";
    ctx.fillText(`${matches} / ${total} Same Vibe!`, 540, 835);

    ctx.fillStyle = "#FAF6F0";
    ctx.font = "bold 48px Georgia, serif";
    ctx.fillText("Couple Superlatives Complete ✨", 540, 1080);

    ctx.fillStyle = "#F3DCA4";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText("Play yours at lovelink.in/games • Just ₹9", 540, 1760);

    const a = document.createElement("a");
    a.download = `${website.names.sender}-${website.names.partner}-whos-more-likely.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#2B0710] px-4 py-12 text-[#FAF6F0]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/quiz-score-backdrop.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-90"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#2B0710]/25 via-[#2B0710]/45 to-[#2B0710]/75"
      />

      <div className="relative z-10 w-full max-w-lg text-center">
        {!done && current ? (
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              className="space-y-6"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#F3DCA4]">
                <Users className="h-3.5 w-3.5 text-[#F3D18A]" />
                Prompt {idx + 1} of {total}
              </span>

              <h1 className="font-serif text-3xl font-bold leading-snug sm:text-4xl">
                {current.prompt}
              </h1>

              <div className="grid grid-cols-2 gap-4 pt-2">
                {(
                  [
                    { key: "sender", label: website.names.sender },
                    { key: "partner", label: website.names.partner },
                  ] as const
                ).map((choice) => {
                  const isPicked = picked === choice.key;
                  const isSenderPick = current.senderPick === choice.key;
                  return (
                    <button
                      key={choice.key}
                      type="button"
                      disabled={picked !== null}
                      onClick={() => handlePick(choice.key)}
                      className={`min-h-[84px] rounded-3xl border px-4 py-5 font-serif text-xl font-bold transition-all ${
                        picked === null
                          ? "border-[#D4AF37]/50 bg-white/10 text-white hover:scale-[1.03] hover:bg-white/20"
                          : isSenderPick
                          ? "border-emerald-400 bg-emerald-500/25 text-white"
                          : isPicked
                          ? "border-rose-400 bg-rose-500/25 text-white"
                          : "border-white/15 bg-white/5 text-white/50"
                      }`}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>

              {picked !== null && (
                <div className="rounded-2xl border border-[#D4AF37]/35 bg-white/10 p-4 backdrop-blur-sm">
                  <p className="text-xs font-bold text-[#F3DCA4]">
                    {picked === current.senderPick
                      ? `Exact Match! You both picked ${
                          current.senderPick === "sender"
                            ? website.names.sender
                            : website.names.partner
                        } 💖`
                      : `${website.names.sender} picked ${
                          current.senderPick === "sender"
                            ? website.names.sender
                            : website.names.partner
                        }! 😄`}
                  </p>
                  {current.note && (
                    <p className="mt-1 text-sm text-[#FAF6F0]/85">
                      {current.note}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleNext}
                    className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#FCE9B8] to-[#E4AF55] px-5 py-2 text-xs font-extrabold text-[#3A0E17]"
                  >
                    {idx + 1 < total ? "Next Prompt" : "See Final Vibe Score"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        ) : (
          <div className="space-y-6">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#F3DCA4]">
              <Sparkles className="h-3.5 w-3.5 text-[#F3D18A]" />
              Who&apos;s More Likely To — Result
            </span>
            <h2 className="font-serif text-3xl font-bold sm:text-4xl">
              {website.names.sender} ♥ {website.names.partner}
            </h2>
            <div className="mx-auto flex h-40 w-40 flex-col items-center justify-center rounded-full border-4 border-[#F2CA7E] bg-white/10">
              <span className="font-serif text-4xl font-extrabold">
                {percent}%
              </span>
              <span className="text-xs text-[#F3DCA4]">
                {matches} / {total} Matched
              </span>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleDownloadCard}
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FCE9B8] to-[#E4AF55] px-5 py-3 text-xs font-extrabold text-[#3A0E17]"
              >
                <Download className="h-4 w-4" />
                Download 9:16 Story Card
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Hey ${website.names.sender}! We matched ${percent}% (${matches}/${total}) on Who's More Likely To! ❤️`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-white/10 px-5 py-3 text-xs font-bold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                Send Score
              </a>
              <button
                type="button"
                onClick={() => {
                  setIdx(0);
                  setPicked(null);
                  setMatches(0);
                  setDone(false);
                }}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/5 px-4 py-3 text-xs font-bold text-white"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {!previewMode && (
              <Link
                href="/games/whos-more-likely"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-white/10 px-6 py-2.5 text-xs font-bold text-[#FAF6F0]"
              >
                <Heart className="h-3.5 w-3.5 text-[#F3D18A]" />
                Make Yours for ₹9 →
              </Link>
            )}
          </div>
        )}
      </div>

      {!previewMode && isDemo && !done && (
        <div className="pointer-events-none fixed bottom-5 right-5 z-50 hidden sm:block">
          <Link
            href="/games/whos-more-likely"
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#FAF6F0] px-5 py-2.5 text-xs font-bold text-[#4E1818] shadow-xl"
          >
            Make Yours for ₹9 →
          </Link>
        </div>
      )}
    </div>
  );
}
