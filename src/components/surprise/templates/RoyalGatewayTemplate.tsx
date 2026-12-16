"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useMotionValueEvent,
  AnimatePresence,
} from "framer-motion";
import { Cinzel, Great_Vibes } from "next/font/google";

const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800", "900"],
  display: "swap",
});

const greatVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

function CalligraphyWrite({
  children,
  className = "",
  delay = 0,
  duration = 1.15,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
}) {
  return (
    <motion.span
      initial={{ clipPath: "inset(0 100% 0 0)", opacity: 0.35 }}
      whileInView={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-block ${greatVibes.className} ${className}`}
    >
      {children}
    </motion.span>
  );
}
import {
  MapPin,
  Clock,
  Calendar,
  Sparkles,
  Check,
  MessageCircle,
  ExternalLink,
  Volume2,
  Pause,
  Play,
  Heart,
  X,
} from "lucide-react";
import Link from "next/link";
import confetti from "canvas-confetti";
import { WebsiteData } from "@/types/website";

interface RoyalGatewayTemplateProps {
  website: WebsiteData;
  previewMode?: boolean;
  isDemo?: boolean;
  onReplayDoors?: () => void;
}

const ARCH_COLORS = [
  {
    bg: "linear-gradient(165deg, #D9A441 0%, #B77E22 100%)",
    border: "#F3D38C",
    label: "DAYS",
  },
  {
    bg: "linear-gradient(165deg, #1F3568 0%, #122147 100%)",
    border: "#7E9AD6",
    label: "HOURS",
  },
  {
    bg: "linear-gradient(165deg, #A4445B 0%, #77273C 100%)",
    border: "#E6A5B4",
    label: "MINUTES",
  },
  {
    bg: "linear-gradient(165deg, #9A422B 0%, #6B2616 100%)",
    border: "#E2A18D",
    label: "SECONDS",
  },
];

function format12Hour(time24?: string): string {
  if (!time24) return "";
  const [hStr, mStr] = time24.split(":");
  const h = Number(hStr);
  if (Number.isNaN(h)) return time24;
  const suffix = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${mStr || "00"} ${suffix}`;
}

function formatReadableDate(raw?: string): string {
  if (!raw) return "18 December 2026";
  const datePart = raw.split("|")[0].trim();
  const parsed = new Date(datePart);
  if (Number.isNaN(parsed.getTime())) return datePart;
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatLongDate(raw?: string): string {
  if (!raw) return "Friday, 18 December 2026";
  const datePart = raw.split("|")[0].trim();
  const parsed = new Date(datePart);
  if (Number.isNaN(parsed.getTime())) return datePart;
  return parsed.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function SaveTheDateScratchCard({
  formattedDate,
  weddingTime,
  city,
  coupleName,
}: {
  formattedDate: string;
  weddingTime: string;
  city: string;
  coupleName: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const isDrawingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#E5C16C");
    grad.addColorStop(0.35, "#C7963A");
    grad.addColorStop(0.65, "#F2D993");
    grad.addColorStop(1, "#AD7A24");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Subtle shimmer grain
    ctx.fillStyle = "rgba(255,255,255,0.16)";
    for (let i = 0; i < 160; i++) {
      ctx.fillRect((i * 37) % w, (i * 53) % h, 2, 2);
    }

    ctx.strokeStyle = "rgba(107, 70, 12, 0.35)";
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, w - 16, h - 16);

    ctx.fillStyle = "#3E2605";
    ctx.font = "600 13px serif";
    ctx.textAlign = "center";
    ctx.fillText("SCRATCH TO REVEAL", w / 2, h / 2 - 4);
    ctx.font = "500 11px sans-serif";
    ctx.fillText("OUR WEDDING DATE", w / 2, h / 2 + 16);
  }, [revealed]);

  const checkProgress = () => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let cleared = 0;
    const step = 16;
    for (let i = 3; i < data.length; i += 4 * step) {
      if (data[i] < 128) cleared++;
    }
    const total = data.length / (4 * step);
    if (cleared / total > 0.36) {
      triggerReveal();
    }
  };

  const triggerReveal = () => {
    if (revealed) return;
    setRevealed(true);
    confetti({
      particleCount: 55,
      spread: 65,
      origin: { y: 0.65 },
      colors: ["#D9A441", "#1F3568", "#8B3124", "#FAF6EF"],
    });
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
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="relative mx-auto mt-10 max-w-md rounded-3xl border border-[#D8C7A8] bg-[#FFFDF8] p-7 text-center shadow-[0_20px_60px_rgba(26,46,90,0.08)]"
    >
      <div className="pointer-events-none absolute inset-2.5 rounded-2xl border border-dashed border-[#DFCFAF]" />
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#8A6D3B]">
        Mark Your Calendar
      </p>
      <h3 className="mt-1.5 font-serif text-2xl font-bold tracking-wide text-[#1A2E5A] sm:text-3xl">
        SAVE THE DATE
      </h3>
      <p className="mt-1 text-xs text-[#6B5A4E]">
        Scratch the gold foil below to reveal when {coupleName} tie the knot
      </p>

      <div className="relative mx-auto mt-5 h-36 w-full max-w-[260px] overflow-hidden rounded-2xl border-2 border-[#C9963B]/50 bg-gradient-to-br from-[#FAF3E3] to-[#FFFDF8] shadow-inner">
        <div className="flex h-full w-full flex-col items-center justify-center px-4 text-center">
          <Sparkles className="mb-1 h-4 w-4 text-[#C9963B]" />
          <p className="font-serif text-lg font-bold text-[#1A2E5A]">
            {formattedDate}
          </p>
          {weddingTime && (
            <p className="mt-0.5 text-xs font-semibold text-[#8B3124]">
              Muhurat / Ceremony • {format12Hour(weddingTime)}
            </p>
          )}
          <p className="mt-1 text-[11px] font-medium text-[#6B5A4E]">{city}</p>
        </div>

        {!revealed && (
          <canvas
            ref={canvasRef}
            width={260}
            height={144}
            onPointerDown={(e) => {
              isDrawingRef.current = true;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (!isDrawingRef.current) return;
              scratchAt(e.clientX, e.clientY);
            }}
            onPointerUp={() => {
              isDrawingRef.current = false;
              checkProgress();
            }}
            onPointerLeave={() => {
              if (isDrawingRef.current) {
                isDrawingRef.current = false;
                checkProgress();
              }
            }}
            className="absolute inset-0 h-full w-full cursor-pointer touch-none"
          />
        )}
      </div>

      {!revealed ? (
        <button
          type="button"
          onClick={triggerReveal}
          className="mt-3 text-[11px] font-semibold uppercase tracking-widest text-[#8A6D3B] underline underline-offset-4 hover:text-[#1A2E5A]"
        >
          Tap to reveal directly
        </button>
      ) : (
        <p className="mt-3 text-xs font-semibold text-[#1F3568]">
          Date unlocked — we cannot wait to celebrate with you!
        </p>
      )}
    </motion.div>
  );
}

function RoyalFestivitiesStage({
  events,
}: {
  events: {
    title: string;
    date: string;
    time: string;
    venue: string;
    dressCode?: string;
  }[];
}) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    restDelta: 0.001,
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const clamped = Math.min(0.9999, Math.max(0, latest));
    const nextIdx = Math.min(
      events.length - 1,
      Math.max(0, Math.floor(clamped * events.length))
    );
    setActiveIdx((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  const carLeft = useTransform(smoothProgress, [0, 1], ["8%", "92%"]);
  const carBounce = useTransform(
    smoothProgress,
    [0, 0.25, 0.5, 0.75, 1],
    [0, -3, 0, -3, 0]
  );
  const roadScaleX = useTransform(smoothProgress, [0, 1], [0.02, 1]);

  const activeEvent = events[activeIdx] || events[0];

  const scrollToEvent = (idx: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const docTop = window.scrollY + rect.top;
    const scrollable = Math.max(1, el.offsetHeight - window.innerHeight);
    const targetProgress =
      events.length <= 1 ? 0 : (idx + 0.2) / events.length;
    window.scrollTo({
      top: docTop + scrollable * Math.min(0.98, targetProgress),
      behavior: "smooth",
    });
  };

  return (
    <section
      ref={stageRef}
      style={{ height: `${Math.max(events.length, 2) * 70}vh` }}
      className="relative bg-transparent"
    >
      <div className="sticky top-0 flex min-h-screen w-full flex-col justify-center overflow-hidden px-4 py-6 sm:py-10">
        <div className="relative z-10 mx-auto w-full max-w-5xl pt-6 sm:pt-8">
          {/* Header */}
          <div className="text-center">
            <p className="text-2xl text-[#8B3124] sm:text-3xl">
              <CalligraphyWrite>{events.length} days of celebration</CalligraphyWrite>
            </p>
            <h2
              className={`mt-1 text-3xl font-bold uppercase tracking-[0.14em] text-[#1A2E5A] drop-shadow-[0_2px_10px_rgba(250,246,239,0.9)] sm:text-5xl ${cinzel.className}`}
            >
              THE ROYAL FESTIVITIES
            </h2>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {events.map((ev, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={`${ev.title}-pill-${idx}`}
                    type="button"
                    onClick={() => scrollToEvent(idx)}
                    className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all duration-300 ${
                      isActive
                        ? "scale-105 bg-[#7E281B] text-[#F7DDA1] shadow-md ring-2 ring-[#E5BE67]"
                        : "border border-[#D8C7A8] bg-[#FFFDF8]/95 text-[#6B5A4E] hover:border-[#C9963B] hover:text-[#1A2E5A]"
                    }`}
                  >
                    {idx + 1}. {ev.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Centerpiece 3D Unfurling Hand-Painted Royal Scroll Slate */}
          <div
            className="relative mt-4 flex min-h-[340px] items-center justify-center sm:min-h-[380px]"
            style={{ perspective: "1400px" }}
          >
            {events.map((ev, idx) => {
              const isActive = idx === activeIdx;
              return (
                <motion.div
                  key={`${ev.title}-scroll-${idx}`}
                  initial={false}
                  animate={{
                    opacity: isActive ? 1 : 0,
                    rotateX: isActive ? 0 : idx < activeIdx ? 16 : -16,
                    y: isActive ? 0 : idx < activeIdx ? -18 : 18,
                    scale: isActive ? 1 : 0.94,
                  }}
                  transition={{
                    duration: 0.42,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  style={{
                    transformStyle: "preserve-3d",
                    pointerEvents: isActive ? "auto" : "none",
                    zIndex: isActive ? 20 : 1,
                  }}
                  className="absolute inset-x-0 mx-auto w-full max-w-xl"
                >
                  <div className="relative mx-auto w-full">
                    <img
                      src="/images/gateway/gateway-royal-scroll.webp"
                      alt={`${ev.title} Royal Ceremony Scroll`}
                      className="h-auto w-full drop-shadow-[0_22px_45px_rgba(78,26,20,0.22)]"
                    />

                    {/* Ceremony Details Centered Inside the Illustrated Scroll Parchment */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center px-[20%] py-[18%] text-center text-[#2A1A14]">
                      <h3
                        className={`whitespace-nowrap text-lg font-bold uppercase tracking-[0.08em] text-[#7E281B] sm:text-3xl sm:tracking-[0.12em] ${cinzel.className}`}
                      >
                        {ev.title}
                      </h3>

                      <div className="mx-auto my-2 h-px w-20 bg-gradient-to-r from-transparent via-[#C9963B] to-transparent" />

                      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[11px] font-semibold text-[#1A2E5A] sm:text-sm">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#8B3124]" />
                          {formatReadableDate(ev.date)}
                        </span>
                        {ev.time && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-[#8B3124]" />
                            {format12Hour(ev.time)}
                          </span>
                        )}
                      </div>

                      {ev.venue && (
                        <p className="mt-1.5 inline-flex items-center justify-center gap-1 text-[11px] font-semibold text-[#5C2219] sm:text-sm">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8B3124]" />
                          {ev.venue}
                        </p>
                      )}

                      {ev.dressCode && (
                        <p className="mt-1.5 text-[10px] italic leading-snug text-[#6B5A4E] sm:text-xs">
                          Dress Code: {ev.dressCode}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Horizontal Watercolor Driving Car & Theme-Matched Milestone Track */}
          <div className="mx-auto mt-4 w-full max-w-3xl px-9 sm:px-6">
            <div className="relative w-full overflow-visible pt-14 sm:pt-20">
              {/* Driving Watercolor Vintage Roadster */}
              <motion.div
                style={{ left: carLeft, y: carBounce }}
                className="pointer-events-none absolute top-2 z-20 -translate-x-1/2 sm:top-2"
              >
                <img
                  src="/images/gateway/gateway-car-side.webp"
                  alt="Vintage Royal Wedding Roadster"
                  className="h-auto w-[104px] max-w-none shrink-0 drop-shadow-[0_8px_12px_rgba(78,26,20,0.22)] sm:w-[190px]"
                />
              </motion.div>

              {/* Track & Perfectly Centered Milestone Dots */}
              <div className="relative mx-auto h-6 w-full">
                {/* Antique Gold & Maroon Royal Road Line */}
                <div className="absolute inset-x-[8%] top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-[#E5D3B3]">
                  <motion.div
                    style={{ scaleX: roadScaleX, transformOrigin: "left" }}
                    className="h-full w-full rounded-full bg-gradient-to-r from-[#E5BE67] via-[#C9963B] to-[#7E281B]"
                  />
                </div>

                {/* Milestone Pins Dead-Center on the Road Line */}
                {events.map((ev, idx) => {
                  const reached = idx <= activeIdx;
                  const isCurrent = idx === activeIdx;
                  const pct =
                    events.length <= 1
                      ? 50
                      : 8 + (idx / (events.length - 1)) * 84;
                  return (
                    <button
                      key={`road-pin-${idx}`}
                      type="button"
                      onClick={() => scrollToEvent(idx)}
                      style={{ left: `${pct}%` }}
                      className="group absolute top-1/2 -translate-x-1/2 -translate-y-1/2"
                      aria-label={`Jump to ${ev.title}`}
                    >
                      <span
                        className={`block h-3.5 w-3.5 rounded-full border-2 transition-all duration-300 sm:h-4 sm:w-4 ${
                          isCurrent
                            ? "scale-125 border-[#FFFDF8] bg-[#7E281B] shadow-[0_0_12px_rgba(126,40,27,0.55)] ring-2 ring-[#E5BE67]"
                            : reached
                            ? "border-[#FFFDF8] bg-[#C9963B]"
                            : "border-[#C9963B] bg-[#FAF6EF]"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Mobile: Clean Numbered Jewel Markers (Zero Label Overlap) */}
              <div className="relative mx-auto mt-1.5 h-6 w-full sm:hidden">
                {events.map((ev, idx) => {
                  const isCurrent = idx === activeIdx;
                  const pct =
                    events.length <= 1
                      ? 50
                      : 8 + (idx / (events.length - 1)) * 84;
                  return (
                    <button
                      key={`road-num-${idx}`}
                      type="button"
                      onClick={() => scrollToEvent(idx)}
                      style={{ left: `${pct}%` }}
                      aria-label={ev.title}
                      className={`absolute top-0 -translate-x-1/2 rounded-full px-2 py-0.5 text-[10px] font-bold transition-all ${
                        isCurrent
                          ? "bg-[#7E281B] text-[#F7DDA1] shadow-sm ring-1 ring-[#E5BE67]"
                          : "text-[#7A6354]"
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              {/* Desktop: Full Milestone Labels Aligned Under Each Pin */}
              <div className="relative mx-auto mt-1 hidden h-7 w-full sm:block">
                {events.map((ev, idx) => {
                  const isCurrent = idx === activeIdx;
                  const pct =
                    events.length <= 1
                      ? 50
                      : 8 + (idx / (events.length - 1)) * 84;
                  return (
                    <button
                      key={`road-label-${idx}`}
                      type="button"
                      onClick={() => scrollToEvent(idx)}
                      style={{ left: `${pct}%` }}
                      className={`absolute top-0 -translate-x-1/2 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider transition-all ${
                        isCurrent
                          ? "bg-[#7E281B] text-[#F7DDA1] shadow-sm ring-1 ring-[#E5BE67]"
                          : "text-[#6B5A4E] hover:text-[#7E281B]"
                      }`}
                    >
                      {ev.title}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 text-center sm:mt-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#7E281B] sm:hidden">
                  {activeIdx + 1}. {activeEvent.title}
                </p>
                <p className="text-2xl text-[#4E1A14] sm:text-3xl">
                  <CalligraphyWrite key={activeEvent.date} duration={0.7}>
                    {formatReadableDate(activeEvent.date)}
                  </CalligraphyWrite>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function RoyalVoiceNoteCard({
  url,
  coupleLabel,
}: {
  url?: string;
  coupleLabel: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);

  useEffect(() => {
    if (!url) return;
    const audio = audioRef.current;
    if (!audio) return;
    const onTime = () => setCurrentTime(audio.currentTime || 0);
    const onEnd = () => {
      setPlaying(false);
      setCurrentTime(0);
    };
    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended", onEnd);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended", onEnd);
    };
  }, [url]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const toggle = () => {
    if (url && audioRef.current) {
      if (playing) {
        audioRef.current.pause();
        setPlaying(false);
      } else {
        audioRef.current.play();
        setPlaying(true);
      }
      return;
    }
    if (playing) {
      if (timerRef.current) clearInterval(timerRef.current);
      setPlaying(false);
    } else {
      setPlaying(true);
      timerRef.current = setInterval(() => {
        setCurrentTime((prev) => {
          if (prev + 0.25 >= 18) {
            if (timerRef.current) clearInterval(timerRef.current);
            setPlaying(false);
            return 0;
          }
          return prev + 0.25;
        });
      }, 250);
    }
  };

  const formatSec = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec < 10 ? "0" : ""}${sec}`;
  };

  return (
    <div className="fixed bottom-5 left-5 z-50">
      {url && <audio ref={audioRef} src={url} preload="metadata" />}
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? "Pause voice note" : "Play voice note"}
        title={`Voice Note from ${coupleLabel}`}
        className="inline-flex items-center gap-2 rounded-full border border-[#C9963B]/80 bg-[#FFFDF7]/95 py-1.5 pl-1.5 pr-3.5 text-[#7E281B] shadow-[0_8px_24px_rgba(78,26,20,0.22)] backdrop-blur-md transition hover:scale-105"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E5BE67] bg-gradient-to-br from-[#7E281B] to-[#52140B] text-[#F7DDA1]">
          {playing ? (
            <Pause className="h-3.5 w-3.5" />
          ) : (
            <Play className="ml-0.5 h-3.5 w-3.5" />
          )}
        </span>

        {playing ? (
          <span className="flex h-3 items-end gap-0.5" aria-hidden="true">
            {[0.6, 1, 0.75, 0.9].map((h, i) => (
              <motion.span
                key={i}
                animate={{ scaleY: [0.4, 1.1, 0.5] }}
                transition={{
                  repeat: Infinity,
                  duration: 0.55,
                  delay: i * 0.1,
                }}
                style={{ height: `${Math.round(h * 100)}%` }}
                className="w-0.5 rounded-full bg-[#7E281B]"
              />
            ))}
          </span>
        ) : (
          <Volume2 className="h-3.5 w-3.5 text-[#8B3124]" />
        )}

        <span className={`text-[10px] font-bold uppercase tracking-[0.16em] ${cinzel.className}`}>
          {playing ? formatSec(currentTime) : "Voice Note"}
        </span>
      </button>
    </div>
  );
}

export function RoyalGatewayTemplate({
  website,
  isDemo,
  onReplayDoors,
}: RoyalGatewayTemplateProps) {
  const extra = website.extraData || {};
  const sender = website.names?.sender || "Rahul";
  const partner = website.names?.partner || "Priya";
  const weddingVenue =
    extra.weddingVenue || "Jagmandir Island Palace, Lake Pichola";
  const weddingCity = extra.weddingCity || "Udaipur, Rajasthan";
  const weddingAddress =
    extra.weddingAddress || "Lake Pichola, Udaipur, Rajasthan";
  const weddingMapUrl =
    extra.weddingMapUrl ||
    `https://maps.google.com/?q=${encodeURIComponent(
      `${weddingVenue}, ${weddingCity}`
    )}`;
  const weddingTime = extra.weddingTime || "18:30";
  const weddingBlessing =
    extra.weddingBlessing ||
    "With the heartfelt blessings of our parents, elders, and beloved families";
  const weddingPortrait =
    extra.weddingPortrait || "/images/wedding/wedding-cartoon-couple.webp";
  const weddingRsvpPhone = extra.rsvpPhone || "+919511779317";
  const groomParents = extra.groomParents || "With endless joy & gratitude";
  const brideParents = extra.brideParents || "Stepping into forever together";
  const occasion = (website.specialDate?.split("|")[1] || "Shubh Vivah").trim();
  const weddingDateRaw = (website.specialDate?.split("|")[0] || "2026-12-18").trim();

  const events = useMemo(() => {
    if (extra.weddingEvents && extra.weddingEvents.length > 0) {
      return extra.weddingEvents;
    }
    return [
      {
        title: "Haldi",
        date: weddingDateRaw,
        time: "11:00",
        venue: weddingVenue,
        dressCode: "Sunlit Yellow & Florals",
      },
      {
        title: "Sangeet",
        date: weddingDateRaw,
        time: "19:30",
        venue: weddingVenue,
        dressCode: "Royal Festive Attire",
      },
      {
        title: occasion,
        date: weddingDateRaw,
        time: weddingTime,
        venue: weddingVenue,
        dressCode: "Royal Indian Heritage",
      },
    ];
  }, [extra.weddingEvents, occasion, weddingDateRaw, weddingTime, weddingVenue]);

  // Countdown state
  const [countdown, setCountdown] = useState({
    days: "00",
    hours: "00",
    minutes: "00",
    seconds: "00",
  });

  useEffect(() => {
    const compute = () => {
      const targetStr = `${weddingDateRaw}T${weddingTime || "18:00"}:00`;
      const target = new Date(targetStr).getTime();
      const now = Date.now();
      const diff = Math.max(0, target - now);
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const m = Math.floor((diff / (1000 * 60)) % 60);
      const s = Math.floor((diff / 1000) % 60);
      setCountdown({
        days: String(d).padStart(2, "0"),
        hours: String(h).padStart(2, "0"),
        minutes: String(m).padStart(2, "0"),
        seconds: String(s).padStart(2, "0"),
      });
    };
    compute();
    const id = setInterval(compute, 1000);
    return () => clearInterval(id);
  }, [weddingDateRaw, weddingTime]);

  // Scroll-linked palace hero parallax (motionsites.ai style)
  const heroRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const palaceY = useTransform(scrollYProgress, [0, 1], ["0%", "18%"]);
  const namesY = useTransform(scrollYProgress, [0, 1], ["0%", "32%"]);
  const namesOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.2]);

  // Lightbox
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // RSVP state
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState("2");
  const [rsvpSent, setRsvpSent] = useState(false);

  const handleRsvp = () => {
    const cleanPhone = weddingRsvpPhone.replace(/[^\d]/g, "");
    const who = guestName.trim() || "A warm guest";
    const text = `Namaste! ${who} (Party of ${guestCount}) is delighted to RSVP for ${sender} & ${partner}'s ${occasion} on ${formatReadableDate(
      weddingDateRaw
    )} at ${weddingVenue}, ${weddingCity}!`;
    window.open(
      `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
    setRsvpSent(true);
  };

  const countdownValues = [
    countdown.days,
    countdown.hours,
    countdown.minutes,
    countdown.seconds,
  ];

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#FAF6EF] text-[#2A1A14]">
      {/* 1. SEAMLESS FULL-BLEED PALACE SUNSET HERO WITH PARALLAX TYPOGRAPHY */}
      <section
        ref={heroRef}
        className="relative flex min-h-[88vh] w-full flex-col items-center justify-start overflow-hidden bg-[#FCEBD2] pt-14 sm:min-h-screen sm:pt-20"
      >
        {/* Full-Bleed Edge-to-Edge Golden Palace Sunset Artwork (No Boxes or Borders) */}
        <motion.div
          style={{ y: palaceY }}
          initial={{ opacity: 0, scale: 1.07 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <img
            src="/images/gateway/gateway-palace-sky.webp"
            alt={`${sender} and ${partner} Royal Rajasthani Palace Wedding`}
            className="h-full w-full object-cover object-bottom"
          />
          {/* Top soft sky luminance for crisp typography + bottom seamless melt into #FAF6EF */}
          <div className="absolute inset-x-0 top-0 h-44 bg-gradient-to-b from-[#FAF6EF]/75 via-[#FAF6EF]/25 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#FAF6EF] via-[#FAF6EF]/70 to-transparent" />
        </motion.div>

        <motion.div
          style={{ y: namesY, opacity: namesOpacity }}
          className="relative z-10 px-4 text-center"
        >
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="text-[11px] font-semibold uppercase tracking-[0.35em] text-[#8B3124] sm:text-xs"
          >
            The {occasion} Celebration of
          </motion.p>
          <h1
            aria-label={`${sender} and ${partner}`}
            className={`mt-2 flex flex-wrap items-center justify-center gap-x-4 text-5xl font-normal leading-tight text-[#4E1A14] drop-shadow-[0_4px_24px_rgba(255,248,238,0.95)] sm:text-7xl md:text-8xl ${greatVibes.className}`}
          >
            <span className="inline-flex">
              {Array.from(sender).map((ch, idx) => (
                <motion.span
                  key={`hs-${idx}`}
                  initial={{ opacity: 0, y: 12, filter: "blur(5px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.25 + idx * 0.06, duration: 0.38 }}
                  className="inline-block whitespace-pre"
                >
                  {ch}
                </motion.span>
              ))}
            </span>

            <motion.span
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.7, duration: 0.4 }}
              className="text-4xl text-[#B77E22] sm:text-6xl"
            >
              &amp;
            </motion.span>

            <span className="inline-flex">
              {Array.from(partner).map((ch, idx) => (
                <motion.span
                  key={`hp-${idx}`}
                  initial={{ opacity: 0, y: 12, filter: "blur(5px)" }}
                  animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                  transition={{ delay: 0.85 + idx * 0.06, duration: 0.38 }}
                  className="inline-block whitespace-pre"
                >
                  {ch}
                </motion.span>
              ))}
            </span>
          </h1>

          {/* Animated Gold Flourish Underline */}
          <svg
            viewBox="0 0 220 20"
            aria-hidden="true"
            className="mx-auto mt-1 h-5 w-48 text-[#B77E22] sm:w-56"
            fill="none"
          >
            <motion.path
              d="M10 10 C50 2, 85 18, 110 10 C135 2, 170 18, 210 10"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ delay: 1.25, duration: 0.9, ease: "easeInOut" }}
            />
          </svg>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#C9963B]/50 bg-[#FFFDF8]/85 px-5 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#5C2219] shadow-sm backdrop-blur-sm"
          >
            <span>{formatReadableDate(weddingDateRaw)}</span>
            <span>•</span>
            <span>{weddingCity}</span>
          </motion.div>

          {onReplayDoors && (
            <div className="mt-4">
              <button
                type="button"
                onClick={onReplayDoors}
                className="rounded-full border border-[#8B3124]/30 bg-white/75 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-widest text-[#6E241C] backdrop-blur-sm transition hover:bg-white"
              >
                Replay 3D Palace Doors
              </button>
            </div>
          )}
        </motion.div>
      </section>

      {/* 2. ROTATING INDIGO MANDALAS + INVITATION LETTER + 4 ARCH COUNTDOWN + GOLD SCRATCH */}
      <section className="relative overflow-hidden bg-[#FAF6EF] px-4 py-16 sm:py-24">
        {/* Clean Pink Lotus & Gold Filigree Watercolor Background (Desktop 16:9 + Seamless Mobile 9:16) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden bg-cover bg-center opacity-90 sm:block"
          style={{ backgroundImage: "url('/images/gateway/gateway-bg-botanical.webp')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-95 sm:hidden"
          style={{ backgroundImage: "url('/images/gateway/gateway-bg-botanical-mobile.webp')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#FAF6EF] to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#FAF6EF] to-transparent"
        />

        <div className="relative z-10 mx-auto max-w-3xl text-center">
          {/* Center Slowly Rotating Mandala Crest (Clear of Corners) */}
          <motion.img
            src="/images/gateway/gateway-mandala-crest.webp"
            alt="Royal Indigo Wedding Mandala Crest"
            initial={{ opacity: 0, scale: 0.85 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            animate={{ rotate: 360 }}
            transition={{
              opacity: { duration: 0.8 },
              scale: { duration: 0.8 },
              rotate: { repeat: Infinity, duration: 90, ease: "linear" },
            }}
            className="mx-auto h-28 w-28 sm:h-32 sm:w-32"
          />

          <p className="mt-5 text-2xl text-[#8B3124] sm:text-3xl">
            <CalligraphyWrite>Together with their families</CalligraphyWrite>
          </p>
          <h2
            className={`mt-1 text-3xl font-bold tracking-wide text-[#1A2E5A] sm:text-4xl ${cinzel.className}`}
          >
            Counting the Moments
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#4F3B31] sm:text-base">
            {website.message}
          </p>

          {/* 4 Ornate Colored Arch Countdown Tiles with 3D Perspective */}
          <div
            className="mx-auto mt-10 grid max-w-xl grid-cols-4 gap-2.5 sm:gap-5"
            style={{ perspective: "1000px" }}
          >
            {ARCH_COLORS.map((arch, idx) => (
              <motion.div
                key={arch.label}
                initial={{ opacity: 0, y: 28, rotateX: 25 }}
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.65, delay: idx * 0.09, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{
                  y: -6,
                  rotateX: 8,
                  rotateY: idx < 2 ? -8 : 8,
                  scale: 1.05,
                }}
                style={{
                  background: arch.bg,
                  borderColor: arch.border,
                  transformStyle: "preserve-3d",
                }}
                className="relative flex flex-col items-center justify-center rounded-b-2xl rounded-t-[999px] border-2 px-2 py-5 text-[#FFFDF8] shadow-[0_16px_35px_rgba(26,46,90,0.22)] sm:py-7"
              >
                <div className="pointer-events-none absolute inset-1.5 rounded-b-xl rounded-t-[999px] border border-white/25" />
                <span className="font-serif text-2xl font-bold tracking-tight sm:text-4xl">
                  {countdownValues[idx]}
                </span>
                <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/90 sm:text-[10px]">
                  {arch.label}
                </span>
              </motion.div>
            ))}
          </div>

          {/* Interactive Gold Foil Save the Date Scratch Card */}
          <SaveTheDateScratchCard
            formattedDate={formatLongDate(weddingDateRaw)}
            weddingTime={weddingTime}
            city={weddingCity}
            coupleName={`${sender} & ${partner}`}
          />
        </div>
      </section>

      {/* STICKY JHAROKHA COURTYARD CANVAS FROM GROOM & BRIDE THROUGH RSVP TILL FOOTER */}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none sticky top-0 z-0 h-screen w-full overflow-hidden bg-[#FAF6EF]"
        >
          {/* Desktop Full 16:9 Jharokha Courtyard */}
          <div
            className="hidden h-full w-full bg-cover bg-center sm:block"
            style={{ backgroundImage: "url('/images/gateway/gateway-bg-courtyard.webp')" }}
          />
          {/* Seamless Mobile 9:16 Jharokha Courtyard */}
          <div
            className="h-full w-full bg-cover bg-center sm:hidden"
            style={{ backgroundImage: "url('/images/gateway/gateway-bg-courtyard-mobile.webp')" }}
          />
          <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#FAF6EF] to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#FAF6EF] to-transparent" />
        </div>

        <div className="relative z-10 -mt-[100vh]">
      {/* 3. SINGLE ROYAL ARCHED COUPLE PORTRAIT + GROOM & BRIDE + OUR FAMILY */}
      <section className="relative overflow-hidden bg-transparent px-9 py-16 sm:px-4 sm:py-24">
        <div className="relative z-10 mx-auto max-w-4xl text-center" style={{ perspective: "1200px" }}>
          {/* Single Royal Mughal Arch Portrait Frame */}
          <motion.div
            initial={{ opacity: 0, y: 28, rotateX: 12, scale: 0.95 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -6, rotateX: 3 }}
            style={{ transformStyle: "preserve-3d" }}
            className="mx-auto flex flex-col items-center"
          >
            <div className="relative w-64 rounded-b-3xl rounded-t-[999px] border-2 border-[#C9963B] bg-gradient-to-b from-[#FFFDF7] via-[#F7DDA1]/45 to-[#F3E1C0] p-3 shadow-[0_26px_65px_rgba(78,26,20,0.18)] sm:w-80 sm:p-3.5">
              {/* Outer Dashed Antique Gold Filigree */}
              <div className="pointer-events-none absolute inset-1.5 rounded-b-[20px] rounded-t-[999px] border border-dashed border-[#8B3124]/40" />

              {/* Inner Arched Image Window */}
              <div className="relative overflow-hidden rounded-b-2xl rounded-t-[999px] border-2 border-[#C9963B]/75 bg-[#FAF6EF] shadow-inner">
                <img
                  src={
                    extra.weddingPortrait &&
                    extra.weddingPortrait !== "/images/wedding/wedding-cartoon-couple.webp"
                      ? extra.weddingPortrait
                      : website.photos?.[0] || weddingPortrait
                  }
                  alt={`${sender} and ${partner} Royal Couple Portrait`}
                  className="h-72 w-full object-cover object-top transition duration-700 hover:scale-[1.03] sm:h-96"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#4E1A14]/25 to-transparent" />
              </div>
            </div>
          </motion.div>

          {/* Groom & Bride Names + Parents */}
          <div className="mx-auto mt-10 grid max-w-2xl items-center gap-6 sm:grid-cols-[1fr_auto_1fr] sm:gap-8">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <p className="text-2xl text-[#8B3124] sm:text-3xl">
                <CalligraphyWrite>The Groom</CalligraphyWrite>
              </p>
              <h3
                className={`mt-0.5 text-2xl font-bold uppercase tracking-[0.1em] text-[#1A2E5A] sm:text-3xl ${cinzel.className}`}
              >
                {sender}
              </h3>
              <p className="mt-1 text-xs text-[#6B5A4E]">{groomParents}</p>
            </motion.div>

            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-[#C9963B]/70 bg-[#FFFDF7] text-2xl text-[#B77E22] shadow-sm">
              <span className={greatVibes.className}>&amp;</span>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-center"
            >
              <p className="text-2xl text-[#8B3124] sm:text-3xl">
                <CalligraphyWrite>The Bride</CalligraphyWrite>
              </p>
              <h3
                className={`mt-0.5 text-2xl font-bold uppercase tracking-[0.1em] text-[#1A2E5A] sm:text-3xl ${cinzel.className}`}
              >
                {partner}
              </h3>
              <p className="mt-1 text-xs text-[#6B5A4E]">{brideParents}</p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="mx-auto mt-14 max-w-2xl"
          >
            <p className="text-2xl text-[#8B3124] sm:text-3xl">
              <CalligraphyWrite>With love and blessings</CalligraphyWrite>
            </p>
            <h3
              className={`mt-1 text-3xl font-bold uppercase tracking-[0.14em] text-[#1A2E5A] ${cinzel.className}`}
            >
              OUR FAMILY
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-[#4F3B31] sm:text-base">
              {weddingBlessing}
            </p>
          </motion.div>
        </div>
      </section>

      {/* 4. THE ROYAL FESTIVITIES (SCROLL-DRIVEN DRIVING CAR & 3D CEREMONY REVEAL) */}
      <RoyalFestivitiesStage events={events} />

      {/* 5. WHERE HEARTS UNITE — THE VENUE */}
      <section className="relative overflow-hidden bg-transparent px-9 py-16 sm:px-4 sm:py-24">
        <div className="relative z-10 mx-auto max-w-4xl" style={{ perspective: "1200px" }}>
          <div className="text-center">
            <p className="text-2xl text-[#8B3124] sm:text-3xl">
              <CalligraphyWrite>Where hearts unite</CalligraphyWrite>
            </p>
            <h2
              className={`mt-1 text-3xl font-bold uppercase tracking-[0.14em] text-[#1A2E5A] sm:text-5xl ${cinzel.className}`}
            >
              THE VENUE
            </h2>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 32, rotateX: 12, scale: 0.96 }}
            whileInView={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            whileHover={{ y: -4, rotateX: 2 }}
            style={{ transformStyle: "preserve-3d" }}
            className="relative mt-10 overflow-hidden rounded-3xl border-2 border-[#C9963B]/75 bg-gradient-to-b from-[#FFFDF7] via-[#FAF1E0] to-[#F3E1C0] p-7 text-[#2A1A14] shadow-[0_24px_60px_rgba(78,26,20,0.14)] sm:p-10"
          >
            {/* Inner Gold Filigree Border */}
            <div className="pointer-events-none absolute inset-2.5 rounded-2xl border border-dashed border-[#C9963B]/55" />

            {/* Soft Watercolor Palace Horizon at Bottom of Card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-cover bg-bottom opacity-30 sm:h-52"
              style={{ backgroundImage: "url('/images/gateway/gateway-palace-sky.webp')" }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FFFDF7] via-[#FAF1E0]/75 to-transparent"
            />

            <div className="relative z-10 grid items-center gap-7 md:grid-cols-12">
              <div className="text-center md:col-span-7 md:text-left">
                <p className="text-2xl text-[#8B3124] sm:text-3xl">
                  <CalligraphyWrite>Join us at</CalligraphyWrite>
                </p>
                <h3
                  className={`mt-1 text-2xl font-bold uppercase tracking-[0.08em] text-[#7E281B] sm:text-3xl ${cinzel.className}`}
                >
                  {weddingVenue}
                </h3>
                <p className="mt-2 text-sm text-[#5C463A]">{weddingAddress}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-[0.22em] text-[#1A2E5A]">
                  {weddingCity}
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
                  <a
                    href={weddingMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-gradient-to-r from-[#7E281B] via-[#681E13] to-[#4E120A] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-[#F7DDA1] shadow-lg transition hover:brightness-110"
                  >
                    <MapPin className="h-4 w-4" />
                    Open in Google Maps
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>

              <div className="md:col-span-5">
                <a
                  href={weddingMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block overflow-hidden rounded-2xl border-2 border-[#C9963B]/60 bg-[#FFFDF8]/90 p-5 text-center text-[#1A2E5A] shadow-sm backdrop-blur-sm transition hover:scale-[1.02] hover:border-[#7E281B]/60"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#C9963B]/60 bg-gradient-to-br from-[#F7DDA1] to-[#C9963B] text-[#4E120A] shadow">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <p className={`mt-3 text-base font-bold text-[#7E281B] ${cinzel.className}`}>
                    TAP FOR DIRECTIONS
                  </p>
                  <p className="mt-1 text-xs text-[#6B5A4E]">
                    Exact pin on Google Maps
                  </p>
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 6. COUPLE GALLERY */}
      {website.photos && website.photos.length > 0 && (
        <section className="relative overflow-hidden bg-transparent px-9 py-16 sm:px-4 sm:py-20">
          <div className="relative z-10 mx-auto max-w-5xl">
            <div className="text-center">
              <p className="font-serif text-lg italic text-[#8B3124]">
                Cherished moments
              </p>
              <h2 className="mt-1 font-serif text-3xl font-bold uppercase tracking-[0.1em] text-[#1A2E5A]">
                OUR GALLERY
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {website.photos.map((photoUrl, idx) => {
                const caption = extra.photoNotes?.[idx];
                return (
                  <motion.button
                    key={`${photoUrl}-${idx}`}
                    type="button"
                    onClick={() => setLightboxUrl(photoUrl)}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.5, delay: idx * 0.06 }}
                    className="group overflow-hidden rounded-2xl border-2 border-[#D6AE5A]/60 bg-white p-1.5 text-left shadow-md transition hover:-translate-y-1"
                  >
                    <div className="aspect-[3/4] overflow-hidden rounded-xl">
                      <img
                        src={photoUrl}
                        alt={caption || `${sender} & ${partner} wedding memory`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    </div>
                    {caption && (
                      <p className="mt-2 truncate px-1 text-[11px] font-medium text-[#5C463A]">
                        {caption}
                      </p>
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 7. WARM ROYAL WHATSAPP RSVP */}
      <section className="relative overflow-hidden bg-transparent px-9 py-16 pb-24 text-[#2A1A14] sm:px-4">
        <div className="relative z-10 mx-auto max-w-xl text-center">
          <Heart className="mx-auto h-7 w-7 text-[#8B3124]" />
          <p className="mt-2 text-2xl text-[#8B3124] sm:text-3xl">
            <CalligraphyWrite>With warmth &amp; joy</CalligraphyWrite>
          </p>
          <h2
            className={`mt-1 text-3xl font-bold uppercase tracking-[0.12em] text-[#1A2E5A] sm:text-4xl ${cinzel.className}`}
          >
            RSVP WITH BLESSINGS
          </h2>
          <p className="mt-2 text-sm text-[#5C463A]">
            Kindly confirm your presence so our families can welcome you warmly.
          </p>

          <div className="mt-7 space-y-3.5 rounded-3xl border-2 border-[#D6AE5A]/60 bg-[#FFFDF8] p-6 text-left shadow-[0_20px_55px_rgba(78,26,20,0.08)] sm:p-8">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#8B3124]">
                Your Name
              </label>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="e.g. Vikram & Family"
                className="min-h-[46px] w-full rounded-xl border border-[#DFCFAF] bg-[#FAF6EF] px-4 text-sm text-[#1A2E5A] outline-none focus:border-[#8B3124]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#8B3124]">
                Number of Guests
              </label>
              <select
                value={guestCount}
                onChange={(e) => setGuestCount(e.target.value)}
                className="min-h-[46px] w-full rounded-xl border border-[#DFCFAF] bg-[#FAF6EF] px-4 text-sm text-[#1A2E5A] outline-none focus:border-[#8B3124]"
              >
                {["1", "2", "3", "4", "5+"].map((n) => (
                  <option key={n} value={n}>
                    {n} {n === "1" ? "Guest" : "Guests"}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleRsvp}
              className="mt-2 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#7E281B] via-[#681E13] to-[#4E120A] px-6 py-3 text-sm font-bold text-[#F7DDA1] shadow-lg transition hover:brightness-110"
            >
              {rsvpSent ? (
                <>
                  <Check className="h-4 w-4" /> RSVP Opened on WhatsApp
                </>
              ) : (
                <>
                  <MessageCircle className="h-4 w-4" /> Confirm Attendance on WhatsApp
                </>
              )}
            </button>
          </div>

          {isDemo && (
            <div className="mt-8 rounded-2xl border border-[#C9963B]/50 bg-[#FFFDF8]/90 p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-[#8B3124]">
                Want this Royal Gateway Invite for your Wedding?
              </p>
              <Link
                href="/create/royal-gateway"
                className="mt-3 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#1A2E5A] px-6 py-2.5 text-sm font-bold text-[#FAF6EF] shadow transition hover:bg-[#27407A]"
              >
                Create Your Royal Gateway Invite (₹199) →
              </Link>
            </div>
          )}
        </div>
      </section>
        </div>
      </div>

      {/* 8. SEAMLESS FULL-BLEED RAJASTHANI DESERT VILLAGE & CAMEL CARAVAN FOOTER */}
      <footer className="relative overflow-hidden bg-[#FAF6EF]">
        <div className="relative w-full">
          {/* Full-Bleed AI Storybook Desert Caravan Illustration */}
          <img
            src="/images/gateway/gateway-desert-footer.webp"
            alt="Rajasthani desert village sunset and royal camel caravan"
            loading="lazy"
            className="block h-auto min-h-[360px] w-full object-cover object-bottom sm:min-h-[460px]"
          />

          {/* Seamless Top Gradient Melt into #FAF6EF */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#FAF6EF] via-[#FAF6EF]/70 to-transparent" />

          {/* Drifting Rose Petals */}
          {[
            { left: "16%", delay: 0, dur: 7 },
            { left: "36%", delay: 1.4, dur: 8.5 },
            { left: "60%", delay: 0.7, dur: 7.5 },
            { left: "80%", delay: 2.1, dur: 9 },
          ].map((petal, idx) => (
            <motion.span
              key={idx}
              aria-hidden="true"
              initial={{ y: -10, opacity: 0, rotate: 0 }}
              animate={{ y: 220, opacity: [0, 0.85, 0], rotate: 180 }}
              transition={{
                repeat: Infinity,
                duration: petal.dur,
                delay: petal.delay,
                ease: "linear",
              }}
              style={{ left: petal.left }}
              className="pointer-events-none absolute top-6 h-3 w-4 rounded-full bg-[#C05264]/70 blur-[0.3px]"
            />
          ))}

          {/* Closing Calligraphy Message Centered in the Upper Ivory Sky */}
          <div className="pointer-events-none absolute inset-x-0 top-10 z-10 mx-auto max-w-xl px-4 text-center sm:top-14">
            <p className="text-3xl text-[#8B3124] drop-shadow-[0_2px_10px_rgba(255,253,248,0.9)] sm:text-5xl">
              <CalligraphyWrite>See you at the celebrations</CalligraphyWrite>
            </p>
            <p
              className={`mt-1 text-2xl font-bold uppercase tracking-[0.16em] text-[#4E1A14] drop-shadow-[0_2px_10px_rgba(255,253,248,0.9)] sm:text-3xl ${cinzel.className}`}
            >
              {sender} &amp; {partner}
            </p>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.25em] text-[#7A4B22]">
              {weddingCity} • {formatReadableDate(weddingDateRaw)}
            </p>
          </div>
        </div>

        {/* Subtle Brand Strip on Warm Sand */}
        <div className="bg-[#9E611D] py-3 text-center text-[11px] font-medium tracking-wider text-[#FAF3E3]/90">
          Made with ♥ on{" "}
          <Link href="/" className="font-bold text-[#F7DDA1] underline-offset-4 hover:underline">
            LoveLink
          </Link>
        </div>
      </footer>

      {/* Compact Sticky Voice Note Play/Pause Pill */}
      {(extra.voiceNoteUrl || isDemo) && (
        <RoyalVoiceNoteCard
          url={extra.voiceNoteUrl || "/audio/reel.mp3"}
          coupleLabel={`${sender} & ${partner}`}
        />
      )}

      {/* Compact Sticky Voice Note Play/Pause Pill */}
      {(extra.voiceNoteUrl || isDemo) && (
        <RoyalVoiceNoteCard
          url={extra.voiceNoteUrl || "/audio/reel.mp3"}
          coupleLabel={`${sender} & ${partner}`}
        />
      )}

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxUrl(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          >
            <button
              type="button"
              onClick={() => setLightboxUrl(null)}
              className="absolute right-4 top-4 rounded-full bg-white/15 p-2 text-white"
            >
              <X className="h-6 w-6" />
            </button>
            <img
              src={lightboxUrl}
              alt="Enlarged wedding memory"
              className="max-h-[88vh] max-w-full rounded-2xl object-contain"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
