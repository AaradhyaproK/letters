"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Download,
  Heart,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import { getQuizScoreBadge, READYMADE_QUIZ_QUESTIONS } from "@/lib/quiz-presets";
import { QuizQuestion, WebsiteData } from "@/types/website";

export function CoupleQuizTemplate({
  website,
  previewMode = false,
  isDemo = false,
}: {
  website: WebsiteData;
  previewMode?: boolean;
  isDemo?: boolean;
}) {
  const questions: QuizQuestion[] =
    website.extraData?.quizQuestions && website.extraData.quizQuestions.length > 0
      ? website.extraData.quizQuestions.slice(0, 20)
      : READYMADE_QUIZ_QUESTIONS.slice(0, 5);

  const howWeMet =
    website.extraData?.howWeMet ||
    website.message ||
    "Every little moment with you is my favourite memory.";

  const [stage, setStage] = useState<"intro" | "playing" | "result">("intro");
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [downloadingCard, setDownloadingCard] = useState(false);

  const currentQ = questions[currentIdx];
  const total = questions.length;
  const percent = total > 0 ? Math.round((score / total) * 100) : 100;
  const badge = getQuizScoreBadge(percent);

  const handleSelectOption = async (optIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optIdx);

    const isCorrect = optIdx === currentQ.correctIndex;
    if (isCorrect) {
      setScore((s) => s + 1);
      try {
        const confetti = (await import("canvas-confetti")).default;
        confetti({
          particleCount: 45,
          spread: 60,
          origin: { y: 0.7 },
          colors: ["#f43f5e", "#D4AF37", "#fb7185"],
        });
      } catch {
        // ignore
      }
    }
  };

  const handleNext = async () => {
    if (currentIdx + 1 < total) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
    } else {
      setStage("result");
      try {
        const confetti = (await import("canvas-confetti")).default;
        confetti({
          particleCount: 110,
          spread: 90,
          origin: { y: 0.55 },
          colors: ["#7A1830", "#f43f5e", "#D4AF37", "#fde047"],
        });
      } catch {
        // ignore
      }
    }
  };

  const handleRestart = () => {
    setStage("intro");
    setCurrentIdx(0);
    setSelectedOption(null);
    setScore(0);
  };

  const handleDownloadScoreCard = async () => {
    setDownloadingCard(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Load the AI romantic fairy-lights & rose petals backdrop
      const loadBackdrop = () =>
        new Promise<HTMLImageElement | null>((resolve) => {
          const img = new Image();
          img.crossOrigin = "anonymous";
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = "/images/quiz-score-backdrop.webp";
        });

      const backdropImg = await loadBackdrop();
      if (backdropImg) {
        ctx.drawImage(backdropImg, 0, 0, 1080, 1920);
        // Subtle dark scrim for crisp readability
        ctx.fillStyle = "rgba(28, 5, 11, 0.25)";
        ctx.fillRect(0, 0, 1080, 1920);
      } else {
        const bg = ctx.createRadialGradient(540, 620, 120, 540, 960, 1300);
        bg.addColorStop(0, "#7D162F");
        bg.addColorStop(0.55, "#4E121E");
        bg.addColorStop(1, "#2A060E");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 1080, 1920);
      }

      // Champagne gold inner frame
      ctx.strokeStyle = "rgba(229, 190, 103, 0.78)";
      ctx.lineWidth = 4;
      ctx.strokeRect(48, 48, 984, 1824);

      ctx.strokeStyle = "rgba(229, 190, 103, 0.28)";
      ctx.lineWidth = 2;
      ctx.strokeRect(66, 66, 948, 1788);

      // Top eyebrow
      ctx.fillStyle = "#F3DCA4";
      ctx.font = "bold 26px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("HOW WELL YOU KNOW EACH OTHER", 540, 195);

      // Couple Names
      ctx.fillStyle = "#FAF6F0";
      ctx.font = "bold 78px Georgia, serif";
      ctx.fillText(
        `${website.names.sender} ♥ ${website.names.partner}`,
        540,
        320
      );

      // Score ring track
      ctx.beginPath();
      ctx.arc(540, 670, 220, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(38, 6, 14, 0.45)";
      ctx.fill();
      ctx.lineWidth = 18;
      ctx.strokeStyle = "rgba(229, 190, 103, 0.16)";
      ctx.stroke();

      // Score gold progress arc
      const startAngle = -Math.PI / 2;
      const endAngle = startAngle + (Math.PI * 2 * Math.max(4, percent)) / 100;
      ctx.beginPath();
      ctx.arc(540, 670, 220, startAngle, endAngle);
      ctx.lineCap = "round";
      ctx.lineWidth = 18;
      ctx.strokeStyle = "#F2CA7E";
      ctx.stroke();

      ctx.fillStyle = "#FAF6F0";
      ctx.font = "bold 148px Georgia, serif";
      ctx.fillText(`${percent}%`, 540, 705);

      ctx.fillStyle = "#F3DCA4";
      ctx.font = "600 32px sans-serif";
      ctx.fillText(`${score} / ${total} Matched`, 540, 785);

      // Badge title
      ctx.fillStyle = "#FAF6F0";
      ctx.font = "bold 52px Georgia, serif";
      ctx.fillText(`✦  ${badge.title}  ✦`, 540, 1000);

      ctx.fillStyle = "rgba(250, 246, 240, 0.85)";
      ctx.font = "32px sans-serif";
      ctx.fillText(badge.subtitle, 540, 1065);

      // Open editorial OUR STORY divider (no nested box)
      ctx.strokeStyle = "rgba(229, 190, 103, 0.38)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(220, 1170);
      ctx.lineTo(860, 1170);
      ctx.stroke();

      ctx.fillStyle = "#F3DCA4";
      ctx.font = "bold 24px sans-serif";
      ctx.fillText("OUR STORY", 540, 1245);

      // Wrap howWeMet text
      ctx.fillStyle = "#FAF6F0";
      ctx.font = "italic 34px Georgia, serif";
      const words = `"${howWeMet}"`.split(" ");
      let line = "";
      let y = 1320;
      for (let i = 0; i < words.length; i++) {
        const test = line + words[i] + " ";
        if (ctx.measureText(test).width > 740 && line) {
          ctx.fillText(line.trim(), 540, y);
          line = words[i] + " ";
          y += 50;
          if (y > 1520) break;
        } else {
          line = test;
        }
      }
      if (line.trim() && y <= 1530) {
        ctx.fillText(line.trim(), 540, y);
      }

      // Footer viral branding
      ctx.fillStyle = "#F6E3B4";
      ctx.font = "bold 30px sans-serif";
      ctx.fillText("Play yours at lovelink.in/quiz • Just ₹9", 540, 1780);

      const link = document.createElement("a");
      link.download = `${website.names.sender}-${website.names.partner}-couple-score.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setDownloadingCard(false);
    }
  };

  return (
    <div
      className={`relative flex min-h-screen flex-col items-center justify-center overflow-hidden ${
        stage === "result"
          ? "bg-[#2B0710] px-5 py-12 text-[#FAF6F0]"
          : "bg-gradient-to-b from-[#FAF6F0] via-[#FFF4F6] to-[#F5EFE6] px-4 py-10 text-[#2A1118]"
      }`}
    >
      {stage === "result" && (
        <>
          {/* Full-screen edge-to-edge romantic backdrop */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/quiz-score-backdrop.webp"
            alt=""
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-95"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 bg-gradient-to-b from-[#2B0710]/20 via-[#2B0710]/35 to-[#2B0710]/70"
          />
        </>
      )}

      <div className="relative z-10 w-full max-w-xl">
        <AnimatePresence mode="wait">
          {stage === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="rounded-[2rem] border border-[#E6D5C8] bg-white p-7 text-center shadow-2xl shadow-[#4E1818]/10 sm:p-10"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#FAF6F0] px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#7A1830]">
                <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
                Couple Quiz Challenge
              </span>

              <h1 className="mt-5 font-serif text-3xl font-bold leading-tight text-[#2A1118] sm:text-4xl">
                Hey {website.names.partner}, How Well Do You Know{" "}
                <span className="italic text-[#7A1830]">
                  {website.names.sender}
                </span>
                ?
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-[#2A1118]/75 sm:text-base">
                {website.names.sender} picked {total} fun questions about your
                story together. Score high to unlock your{" "}
                <strong>Cute Couple Score Card</strong>!
              </p>

              <div className="mt-6 rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0]/80 p-4 text-left">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#8A5A2B]">
                  How You Know Each Other
                </p>
                <p className="mt-1 font-serif text-sm italic text-[#2A1118]/85">
                  &ldquo;{howWeMet}&rdquo;
                </p>
              </div>

              <button
                type="button"
                onClick={() => setStage("playing")}
                className="mt-7 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-gradient-romantic px-7 py-3.5 text-sm font-bold text-[#FAF6F0] shadow-xl shadow-[#4E1818]/25 transition-transform hover:scale-[1.02]"
              >
                Start Couple Quiz ({total} Questions)
                <ArrowRight className="h-4 w-4" />
              </button>
            </motion.div>
          )}

          {stage === "playing" && currentQ && (
            <motion.div
              key={currentQ.id || currentIdx}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="rounded-[2rem] border border-[#E6D5C8] bg-white p-6 shadow-2xl shadow-[#4E1818]/10 sm:p-9"
            >
              {/* Progress */}
              <div className="flex items-center justify-between text-xs font-bold text-[#7A1830]">
                <span>
                  Question {currentIdx + 1} of {total}
                </span>
                <span>Score: {score}</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#F1E6DB]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#7A1830] to-[#D4AF37] transition-all duration-300"
                  style={{ width: `${((currentIdx + 1) / total) * 100}%` }}
                />
              </div>

              <h2 className="mt-6 font-serif text-2xl font-bold leading-snug text-[#2A1118]">
                {currentQ.question}
              </h2>

              <div className="mt-5 space-y-3">
                {currentQ.options.map((opt, oIdx) => {
                  const isAnswered = selectedOption !== null;
                  const isPicked = selectedOption === oIdx;
                  const isRight = oIdx === currentQ.correctIndex;

                  let style =
                    "border-[#E5D6CA] bg-[#FAF6F0]/60 text-[#2A1118] hover:border-[#7A1830]/50 hover:bg-[#FAF6F0]";
                  if (isAnswered) {
                    if (isRight) {
                      style =
                        "border-emerald-400 bg-emerald-50 text-emerald-950 font-bold";
                    } else if (isPicked && !isRight) {
                      style = "border-rose-400 bg-rose-50 text-rose-900";
                    } else {
                      style = "border-[#EDE0D6] bg-white/60 text-[#2A1118]/45";
                    }
                  }

                  return (
                    <button
                      key={`${oIdx}-${opt}`}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handleSelectOption(oIdx)}
                      className={`flex min-h-[50px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition-all ${style}`}
                    >
                      <span>{opt}</span>
                      {isAnswered && isRight && (
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                      )}
                      {isAnswered && isPicked && !isRight && (
                        <XCircle className="h-5 w-5 shrink-0 text-rose-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0] p-4"
                >
                  <p className="text-xs font-bold text-[#7A1830]">
                    {selectedOption === currentQ.correctIndex
                      ? "Nailed it! 💖"
                      : "Haha, close enough! 😄"}
                  </p>
                  {currentQ.reaction && (
                    <p className="mt-1 text-sm text-[#2A1118]/80">
                      {currentQ.reaction}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={handleNext}
                    className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-full bg-gradient-romantic px-5 py-2.5 text-xs font-bold text-[#FAF6F0] shadow-md"
                  >
                    {currentIdx + 1 < total
                      ? "Next Question"
                      : "See Your Couple Score Card"}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}

          {stage === "result" && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mx-auto max-w-md space-y-6 text-center"
            >
              {/* Full-bleed Luxury Result Content (No outer card box, no inner box) */}
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[#D4AF37]/70 bg-[#5E1324]/75 shadow-[0_0_24px_rgba(212,175,55,0.25)] backdrop-blur-sm">
                <Trophy className="h-7 w-7 text-[#F3D18A]" />
              </div>

              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F3DCA4]/95">
                  How Well You Know Each Other
                </p>

                <h2 className="mt-2 flex flex-wrap items-center justify-center gap-2 font-serif text-3xl font-bold tracking-tight text-[#FAF6F0] sm:text-4xl">
                  <span>{website.names.sender}</span>
                  <Heart className="h-6 w-6 fill-[#E5BE67] text-[#E5BE67] drop-shadow-sm" />
                  <span>{website.names.partner}</span>
                </h2>
              </div>

              {/* Animated Gold SVG Progress Ring */}
              <div className="relative mx-auto flex h-44 w-44 items-center justify-center">
                <Sparkles
                  aria-hidden="true"
                  className="absolute -left-4 top-8 h-3.5 w-3.5 text-[#F3D18A]/75"
                />
                <Sparkles
                  aria-hidden="true"
                  className="absolute -right-4 top-10 h-4 w-4 text-[#F3D18A]/85"
                />

                <svg
                  viewBox="0 0 160 160"
                  className="h-full w-full -rotate-90 drop-shadow-[0_0_16px_rgba(242,202,126,0.3)]"
                >
                  <defs>
                    <linearGradient
                      id="quiz-gold-arc"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#FFF0C2" />
                      <stop offset="50%" stopColor="#F2CA7E" />
                      <stop offset="100%" stopColor="#D4AF37" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="80"
                    cy="80"
                    r="68"
                    fill="rgba(28, 4, 10, 0.42)"
                    stroke="rgba(212, 175, 55, 0.16)"
                    strokeWidth="9"
                  />
                  <motion.circle
                    cx="80"
                    cy="80"
                    r="68"
                    fill="none"
                    stroke="url(#quiz-gold-arc)"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 68}
                    initial={{ strokeDashoffset: 2 * Math.PI * 68 }}
                    animate={{
                      strokeDashoffset:
                        2 *
                        Math.PI *
                        68 *
                        (1 - Math.max(4, percent) / 100),
                    }}
                    transition={{ duration: 1.1, ease: "easeOut" }}
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-serif text-4xl font-extrabold text-[#FAF6F0] sm:text-5xl">
                    {percent}%
                  </span>
                  <span className="mt-0.5 text-xs font-semibold text-[#F3DCA4]">
                    {score} / {total} Matched
                  </span>
                </div>

                <Heart
                  aria-hidden="true"
                  className="absolute -bottom-1.5 h-3.5 w-3.5 fill-rose-400 text-rose-400"
                />
              </div>

              <div>
                <p className="flex items-center justify-center gap-2 font-serif text-2xl font-bold text-[#FAF6F0]">
                  <Sparkles className="h-4 w-4 text-[#F3D18A]" />
                  <span>{badge.title}</span>
                  <Sparkles className="h-4 w-4 text-[#F3D18A]" />
                </p>
                <p className="mt-1 text-sm text-[#FAF6F0]/80">
                  {badge.subtitle}
                </p>
              </div>

              {/* Clean Open OUR STORY Section (No box inside box) */}
              <div className="mx-auto max-w-sm border-y border-[#D4AF37]/30 py-4 text-center">
                <p className="flex items-center justify-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F3DCA4]">
                  <BookOpen className="h-3.5 w-3.5 text-[#F3D18A]" />
                  Our Story
                </p>
                <p className="mt-2 font-serif text-sm italic leading-relaxed text-[#FAF6F0]/95">
                  &ldquo;{howWeMet}&rdquo;
                </p>
              </div>

              {/* Gold Metallic CTA + Play Again */}
              <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                <button
                  type="button"
                  onClick={handleDownloadScoreCard}
                  disabled={downloadingCard}
                  className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-full border border-[#FFF2CC]/80 bg-gradient-to-r from-[#FCE9B8] via-[#F2CA7E] to-[#E4AF55] px-5 py-3 text-xs font-extrabold text-[#3A0E17] shadow-[0_8px_24px_rgba(242,202,126,0.3)] transition-transform hover:scale-[1.02]"
                >
                  <Download className="h-4 w-4" />
                  Download 9:16 Story Card
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-full border border-[#D4AF37]/40 bg-white/[0.06] px-5 py-3 text-xs font-bold text-[#FAF6F0] hover:bg-white/15"
                >
                  <RotateCcw className="h-4 w-4" />
                  Play Again
                </button>
              </div>

              {!previewMode && (
                <div className="pt-2 text-center">
                  <p className="text-xs font-medium text-[#FAF6F0]/75">
                    Want to challenge your partner with your own custom questions?
                  </p>
                  <Link
                    href="/quiz"
                    className="mt-2.5 inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-white/10 px-6 py-2 text-xs font-bold text-[#FAF6F0] backdrop-blur-sm transition-transform hover:scale-[1.02] hover:bg-white/20"
                  >
                    <Heart className="h-3.5 w-3.5 text-[#F3D18A]" />
                    Make Your Own Couple Quiz (Just ₹9) →
                  </Link>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {!previewMode && isDemo && stage !== "result" && (
        <div className="pointer-events-none fixed bottom-5 right-5 z-50">
          <Link
            href="/quiz"
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#4E1818] px-5 py-2.5 text-xs font-bold text-[#FAF6F0] shadow-xl ring-1 ring-white/20 transition-transform hover:scale-[1.03]"
          >
            Make Yours for ₹9 →
          </Link>
        </div>
      )}
    </div>
  );
}
