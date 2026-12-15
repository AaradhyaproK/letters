"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Heart, MessageCircle, Sparkles } from "lucide-react";
import { READYMADE_SCRATCH_COUPONS } from "@/lib/game-presets";
import { ScratchCouponItem, WebsiteData } from "@/types/website";

function ScratchCard({
  coupon,
  senderName,
}: {
  coupon: ScratchCouponItem;
  senderName: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const scratchingRef = useRef(false);
  const strokeCountRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = (canvas.width = 400);
    const h = (canvas.height = 220);

    // Rich champagne-gold foil texture
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#FCE9B8");
    grad.addColorStop(0.5, "#E7BD6D");
    grad.addColorStop(1, "#C9933B");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle shimmer lines
    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 2;
    for (let x = -h; x < w + h; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + h, h);
      ctx.stroke();
    }

    ctx.fillStyle = "#4A121D";
    ctx.font = "bold 22px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("✨ SCRATCH WITH FINGER ✨", w / 2, h / 2 + 8);
  }, [revealed]);

  const triggerReveal = async () => {
    if (revealed) return;
    setRevealed(true);
    try {
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 55,
        spread: 65,
        origin: { y: 0.65 },
        colors: ["#FCE9B8", "#D4AF37", "#f43f5e"],
      });
    } catch {
      // ignore
    }
  };

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * canvas.width;
    const y = ((clientY - rect.top) / rect.height) * canvas.height;

    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 28, 0, Math.PI * 2);
    ctx.fill();

    strokeCountRef.current += 1;
    if (strokeCountRef.current >= 16) {
      triggerReveal();
    }
  };

  const waText = encodeURIComponent(
    `Hey ${senderName}! I just scratched my LoveLink Golden Coupon and I'm claiming: ${coupon.emoji} ${coupon.title} ❤️`
  );

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/50 bg-[#3B0C17]/85 p-5 text-center shadow-xl backdrop-blur-sm">
      <div className="flex min-h-[155px] flex-col items-center justify-center">
        <span className="text-3xl">{coupon.emoji}</span>
        <h3 className="mt-2 font-serif text-lg font-bold text-[#FAF6F0]">
          {coupon.title}
        </h3>
        <p className="mt-1 text-xs text-[#F3DCA4]/85">{coupon.subtitle}</p>
        <a
          href={`https://wa.me/?text=${waText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FCE9B8] via-[#F2CA7E] to-[#E4AF55] px-4 py-2 text-[11px] font-extrabold text-[#3A0E17] shadow-md transition-transform hover:scale-[1.03]"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          Redeem on WhatsApp →
        </a>
      </div>

      {!revealed && (
        <canvas
          ref={canvasRef}
          onPointerDown={(e) => {
            scratchingRef.current = true;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!scratchingRef.current) return;
            scratchAt(e.clientX, e.clientY);
          }}
          onPointerUp={() => {
            scratchingRef.current = false;
          }}
          onPointerCancel={() => {
            scratchingRef.current = false;
          }}
          style={{ touchAction: "none" }}
          className="absolute inset-0 h-full w-full cursor-pointer"
        />
      )}

      {!revealed && (
        <button
          type="button"
          onClick={triggerReveal}
          className="absolute bottom-2 right-2.5 z-10 rounded-full bg-[#3A0E17]/80 px-2.5 py-1 text-[10px] font-bold text-[#FCE9B8] backdrop-blur-xs hover:bg-[#3A0E17]"
        >
          Tap to Reveal
        </button>
      )}
    </div>
  );
}

export function ScratchCouponsTemplate({
  website,
  previewMode = false,
  isDemo = false,
}: {
  website: WebsiteData;
  previewMode?: boolean;
  isDemo?: boolean;
}) {
  const coupons =
    website.extraData?.scratchCoupons &&
    website.extraData.scratchCoupons.length > 0
      ? website.extraData.scratchCoupons
      : READYMADE_SCRATCH_COUPONS.slice(0, 4);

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

      <div className="relative z-10 mx-auto max-w-3xl">
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-white/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-widest text-[#F3DCA4]">
            <Sparkles className="h-3.5 w-3.5 text-[#F3D18A]" />
            Golden Love Coupons
          </span>
          <h1 className="mt-4 font-serif text-3xl font-bold sm:text-5xl">
            For {website.names.partner}, With Love from{" "}
            <span className="italic text-[#F3D18A]">{website.names.sender}</span>
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#FAF6F0]/80 sm:text-base">
            {website.message ||
              "Rub the gold foil on any card below to reveal a real promise you can redeem on WhatsApp anytime!"}
          </p>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {coupons.map((coupon) => (
            <ScratchCard
              key={coupon.id}
              coupon={coupon}
              senderName={website.names.sender}
            />
          ))}
        </div>

        {!previewMode && (
          <div className="mt-10 text-center">
            <p className="text-xs text-[#FAF6F0]/75">
              Want to make your own Golden Scratch Coupons for your partner?
            </p>
            <Link
              href="/games/scratch-coupons"
              className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-white/10 px-6 py-2.5 text-xs font-bold text-[#FAF6F0] backdrop-blur-sm hover:bg-white/20"
            >
              <Heart className="h-3.5 w-3.5 text-[#F3D18A]" />
              Make Yours for ₹9 →
            </Link>
          </div>
        )}
      </div>

      {!previewMode && isDemo && (
        <div className="pointer-events-none fixed bottom-5 right-5 z-50 hidden sm:block">
          <Link
            href="/games/scratch-coupons"
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#FAF6F0] px-5 py-2.5 text-xs font-bold text-[#4E1818] shadow-xl"
          >
            Make Yours for ₹9 →
          </Link>
        </div>
      )}
    </div>
  );
}
