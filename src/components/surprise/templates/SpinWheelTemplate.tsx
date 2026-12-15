"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Download,
  Heart,
  MessageCircle,
  RotateCw,
  Sparkles,
  Ticket,
} from "lucide-react";
import { READYMADE_WHEEL_OPTIONS } from "@/lib/game-presets";
import { WebsiteData, WheelOptionItem } from "@/types/website";

const SLICE_COLORS = [
  "#6B1227",
  "#470D1B",
  "#7A1830",
  "#380A15",
  "#5D1022",
  "#420B18",
  "#6E142A",
  "#330812",
];

export function SpinWheelTemplate({
  website,
  previewMode = false,
  isDemo = false,
}: {
  website: WebsiteData;
  previewMode?: boolean;
  isDemo?: boolean;
}) {
  const options: WheelOptionItem[] =
    website.extraData?.wheelOptions && website.extraData.wheelOptions.length >= 2
      ? website.extraData.wheelOptions.slice(0, 8)
      : READYMADE_WHEEL_OPTIONS;

  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [winner, setWinner] = useState<WheelOptionItem | null>(null);

  const sliceAngle = 360 / options.length;

  const handleSpin = () => {
    if (spinning) return;
    setSpinning(true);
    setWinner(null);

    const winIndex = Math.floor(Math.random() * options.length);
    const extraSpins = 360 * 5;
    // Pointer is at top (0 deg / -90 deg in SVG); align slice center under top pointer
    const targetSliceCenter = winIndex * sliceAngle + sliceAngle / 2;
    const targetMod = (360 - targetSliceCenter) % 360;
    const currentMod = rotation % 360;
    const delta = (targetMod - currentMod + 360) % 360;
    const nextRot = rotation + extraSpins + delta;

    setRotation(nextRot);

    window.setTimeout(async () => {
      setSpinning(false);
      setWinner(options[winIndex]);
      try {
        const confetti = (await import("canvas-confetti")).default;
        confetti({
          particleCount: 90,
          spread: 80,
          origin: { y: 0.6 },
          colors: ["#FCE9B8", "#D4AF37", "#f43f5e"],
        });
      } catch {
        // ignore
      }
    }, 3600);
  };

  const handleDownloadTicket = async () => {
    if (!winner) return;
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
    ctx.fillText("OFFICIAL COUPLE DATE PASS", 540, 260);

    ctx.fillStyle = "#FAF6F0";
    ctx.font = "bold 76px Georgia, serif";
    ctx.fillText(
      `${website.names.sender} ♥ ${website.names.partner}`,
      540,
      390
    );

    ctx.fillStyle = "rgba(255,255,255,0.08)";
    ctx.beginPath();
    ctx.roundRect(100, 580, 880, 600, 40);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#E5BE67";
    ctx.stroke();

    ctx.fillStyle = "#F2CA7E";
    ctx.font = "bold 64px Georgia, serif";
    ctx.fillText(winner.label, 540, 820);

    ctx.fillStyle = "#FAF6F0";
    ctx.font = "34px sans-serif";
    ctx.fillText(winner.note || "Redeemable anytime!", 540, 920);

    ctx.fillStyle = "#F3DCA4";
    ctx.font = "bold 30px sans-serif";
    ctx.fillText("Spin yours at lovelink.in/games • Just ₹9", 540, 1760);

    const a = document.createElement("a");
    a.download = `${website.names.sender}-${website.names.partner}-date-ticket.png`;
    a.href = canvas.toDataURL("image/png");
    a.click();
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#2B0710] px-4 py-12 text-[#FAF6F0] sm:px-6">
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

      <div className="relative z-10 mx-auto max-w-xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#F3DCA4]">
          <Sparkles className="h-3.5 w-3.5 text-[#F3D18A]" />
          Spin the Date Wheel
        </span>

        <h1 className="mt-4 font-serif text-3xl font-bold sm:text-4xl">
          {website.names.sender} ♥ {website.names.partner}
        </h1>
        <p className="mt-2 text-sm text-[#FAF6F0]/80">
          {website.message ||
            "Spin the wheel to decide tonight's surprise date or romantic dare!"}
        </p>

        {/* Wheel Container */}
        <div className="relative mx-auto mt-8 h-72 w-72 sm:h-80 sm:w-80">
          {/* Top Golden Pointer */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-2 border-x-[14px] border-t-[24px] border-x-transparent border-t-[#FCE9B8] drop-shadow-lg"
          />

          <div
            className="h-full w-full rounded-full border-4 border-[#D4AF37] shadow-[0_0_40px_rgba(212,175,55,0.28)]"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: "transform 3.6s cubic-bezier(0.17, 0.89, 0.22, 1)",
            }}
          >
            <svg viewBox="-100 -100 200 200" className="h-full w-full">
              {options.map((opt, idx) => {
                const startDeg = idx * sliceAngle - 90;
                const endDeg = startDeg + sliceAngle;
                const startRad = (startDeg * Math.PI) / 180;
                const endRad = (endDeg * Math.PI) / 180;
                const x1 = Math.cos(startRad) * 98;
                const y1 = Math.sin(startRad) * 98;
                const x2 = Math.cos(endRad) * 98;
                const y2 = Math.sin(endRad) * 98;
                const largeArc = sliceAngle > 180 ? 1 : 0;
                const midDeg = startDeg + sliceAngle / 2;

                return (
                  <g key={opt.id}>
                    <path
                      d={`M 0 0 L ${x1} ${y1} A 98 98 0 ${largeArc} 1 ${x2} ${y2} Z`}
                      fill={SLICE_COLORS[idx % SLICE_COLORS.length]}
                      stroke="rgba(212,175,55,0.45)"
                      strokeWidth="1"
                    />
                    <text
                      x="58"
                      y="3"
                      fill="#FAF6F0"
                      fontSize="7.5"
                      fontWeight="bold"
                      textAnchor="middle"
                      transform={`rotate(${midDeg})`}
                    >
                      {opt.label.length > 16
                        ? `${opt.label.slice(0, 15)}…`
                        : opt.label}
                    </text>
                  </g>
                );
              })}
              <circle
                cx="0"
                cy="0"
                r="16"
                fill="#F2CA7E"
                stroke="#3A0E17"
                strokeWidth="3"
              />
            </svg>
          </div>
        </div>

        <button
          type="button"
          disabled={spinning}
          onClick={handleSpin}
          className="mt-7 inline-flex min-h-[50px] items-center justify-center gap-2 rounded-full border border-[#FFF2CC]/80 bg-gradient-to-r from-[#FCE9B8] via-[#F2CA7E] to-[#E4AF55] px-8 py-3 text-sm font-extrabold text-[#3A0E17] shadow-lg transition-transform hover:scale-[1.03] disabled:opacity-60"
        >
          <RotateCw className={`h-4 w-4 ${spinning ? "animate-spin" : ""}`} />
          {spinning ? "Spinning..." : winner ? "Spin Again" : "Spin the Wheel ✨"}
        </button>

        {winner && (
          <div className="mt-7 rounded-3xl border border-[#D4AF37]/50 bg-white/[0.08] p-6 backdrop-blur-md">
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#F3DCA4]">
              <Ticket className="h-4 w-4 text-[#F3D18A]" />
              Your Date Pass Unlocked!
            </p>
            <h2 className="mt-2 font-serif text-2xl font-bold text-white">
              {winner.label}
            </h2>
            {winner.note && (
              <p className="mt-1 text-sm text-[#FAF6F0]/80">{winner.note}</p>
            )}

            <div className="mt-5 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleDownloadTicket}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full bg-[#FAF6F0] px-4 py-2 text-xs font-bold text-[#4E1818]"
              >
                <Download className="h-4 w-4" />
                Download 9:16 Ticket
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `Hey ${website.names.sender}! I spun our LoveLink Date Wheel and landed on: ${winner.label} ❤️`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
              >
                <MessageCircle className="h-4 w-4" />
                Claim on WhatsApp
              </a>
            </div>
          </div>
        )}

        {!previewMode && (
          <div className="mt-10 text-center">
            <Link
              href="/games/spin-wheel"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/45 bg-white/10 px-6 py-2.5 text-xs font-bold text-[#FAF6F0] hover:bg-white/20"
            >
              <Heart className="h-3.5 w-3.5 text-[#F3D18A]" />
              Make Your Own Date Wheel (Just ₹9) →
            </Link>
          </div>
        )}
      </div>

      {!previewMode && isDemo && !winner && (
        <div className="pointer-events-none fixed bottom-5 right-5 z-50 hidden sm:block">
          <Link
            href="/games/spin-wheel"
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#FAF6F0] px-5 py-2.5 text-xs font-bold text-[#4E1818] shadow-xl"
          >
            Make Yours for ₹9 →
          </Link>
        </div>
      )}
    </div>
  );
}
