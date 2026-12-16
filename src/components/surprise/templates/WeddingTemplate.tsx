"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { motion } from "framer-motion";
import {
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Copy,
  Download,
  Heart,
  MapPin,
  MessageCircle,
  Navigation,
  Plane,
  QrCode as QrIcon,
  Share2,
  Shirt,
  Sparkles,
  Users,
} from "lucide-react";
import { WebsiteData } from "@/types/website";
import { formatSpecialDate } from "@/lib/date";
import { MemorySlideshow } from "@/components/surprise/StoryChrome";

async function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawCuspedArchCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const cx = x + w / 2;
  const topCrown = 72;
  const botDip = 52;
  const archTopY = y + topCrown;
  const archBotY = y + h - botDip;

  ctx.beginPath();
  // Top cusped Mughal/Temple Jharokha arch
  ctx.moveTo(x, archTopY);
  ctx.bezierCurveTo(x, y + 42, x + w * 0.08, y + 36, x + w * 0.14, y + 30);
  ctx.bezierCurveTo(x + w * 0.24, y + 30, x + w * 0.32, y + 18, x + w * 0.4, y + 12);
  ctx.bezierCurveTo(x + w * 0.45, y + 7, cx - 14, y + 2, cx, y);
  ctx.bezierCurveTo(cx + 14, y + 2, x + w * 0.55, y + 7, x + w * 0.6, y + 12);
  ctx.bezierCurveTo(x + w * 0.68, y + 18, x + w * 0.76, y + 30, x + w * 0.86, y + 30);
  ctx.bezierCurveTo(x + w * 0.92, y + 36, x + w, y + 42, x + w, archTopY);

  // Right side
  ctx.lineTo(x + w, archBotY);

  // Bottom cusped arch
  ctx.bezierCurveTo(x + w, y + h - 26, x + w * 0.92, y + h - 22, x + w * 0.86, y + h - 18);
  ctx.bezierCurveTo(x + w * 0.76, y + h - 18, x + w * 0.68, y + h - 10, x + w * 0.6, y + h - 6);
  ctx.bezierCurveTo(x + w * 0.55, y + h - 3, cx + 14, y + h - 1, cx, y + h);
  ctx.bezierCurveTo(cx - 14, y + h - 1, x + w * 0.45, y + h - 3, x + w * 0.4, y + h - 6);
  ctx.bezierCurveTo(x + w * 0.32, y + h - 10, x + w * 0.24, y + h - 18, x + w * 0.14, y + h - 18);
  ctx.bezierCurveTo(x + w * 0.08, y + h - 22, x, y + h - 26, x, archBotY);

  ctx.closePath();
}

function drawGoldLeafSprig(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  dir: 1 | -1
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(dir, 1);
  ctx.strokeStyle = "#C99E32";
  ctx.fillStyle = "rgba(201, 158, 50, 0.68)";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(0, 12);
  ctx.bezierCurveTo(28, 8, 56, 0, 86, -12);
  ctx.stroke();

  const leaves = [
    { x: 24, y: 6, rx: 14, ry: 6, rot: -0.6 },
    { x: 48, y: 0, rx: 14, ry: 6, rot: -0.55 },
    { x: 70, y: -8, rx: 12, ry: 5, rot: -0.45 },
    { x: 32, y: 12, rx: 13, ry: 5, rot: 0.55 },
    { x: 56, y: 6, rx: 12, ry: 5, rot: 0.5 },
  ];
  for (const lf of leaves) {
    ctx.save();
    ctx.translate(lf.x, lf.y);
    ctx.rotate(lf.rot);
    ctx.beginPath();
    ctx.ellipse(0, 0, lf.rx, lf.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

async function downloadRoyalWeddingInvitePng({
  shareUrl,
  sender,
  partner,
  blessing,
  groomParents,
  brideParents,
  displayDate,
  venueName,
  cityName,
  events,
  portraitUrl,
  occasionLabel = "Wedding",
}: {
  shareUrl: string;
  sender: string;
  partner: string;
  blessing: string;
  groomParents: string;
  brideParents: string;
  displayDate: string;
  venueName: string;
  cityName: string;
  events: { title: string; date: string; time: string; venue: string }[];
  portraitUrl?: string;
  occasionLabel?: string;
}) {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }

  const W = 1600;
  const H = 2050;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // 1. Deep Burgundy Base + Lush Floral/Lantern Backdrop
  ctx.fillStyle = "#2A060E";
  ctx.fillRect(0, 0, W, H);

  const [bgImg, coupleImg] = await Promise.all([
    loadImg("/images/wedding/wedding-card-backdrop.webp"),
    loadImg(portraitUrl || "/images/wedding/wedding-cartoon-couple.webp"),
  ]);

  if (bgImg) {
    const scale = Math.max(W / bgImg.width, H / bgImg.height);
    const dw = bgImg.width * scale;
    const dh = bgImg.height * scale;
    ctx.save();
    ctx.globalAlpha = 0.85;
    ctx.drawImage(bgImg, (W - dw) / 2, (H - dh) / 2, dw, dh);
    ctx.restore();
  }

  // Soft dark vignette for crisp contrast
  const vig = ctx.createLinearGradient(0, 0, 0, H);
  vig.addColorStop(0, "rgba(26, 4, 9, 0.58)");
  vig.addColorStop(0.5, "rgba(42, 7, 15, 0.35)");
  vig.addColorStop(1, "rgba(22, 3, 7, 0.82)");
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);

  // 2. Top Royal Title Above Arch
  ctx.textAlign = "center";
  ctx.fillStyle = "#FAF6F0";
  ctx.font = "bold 46px 'Playfair Display', Georgia, serif";
  ctx.fillText(`Official ${occasionLabel} QR Card`, W / 2, 118);

  ctx.fillStyle = "rgba(255, 228, 230, 0.88)";
  ctx.font = "24px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(
    "Includes all ceremony timings, venue details, and a scannable QR code",
    W / 2,
    164
  );

  // 3. Cusped Temple Jharokha Arch Card
  const cardX = 210;
  const cardY = 215;
  const cardW = W - 420;
  const cardH = 1715;

  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.65)";
  ctx.shadowBlur = 55;
  ctx.shadowOffsetY = 22;
  drawCuspedArchCard(ctx, cardX, cardY, cardW, cardH);
  const ivoryGrad = ctx.createLinearGradient(0, cardY, 0, cardY + cardH);
  ivoryGrad.addColorStop(0, "#FCF7EC");
  ivoryGrad.addColorStop(0.5, "#FBF4E5");
  ivoryGrad.addColorStop(1, "#F7ECDA");
  ctx.fillStyle = ivoryGrad;
  ctx.fill();
  ctx.restore();

  // Outer & Inner Gold Arch Borders
  drawCuspedArchCard(ctx, cardX, cardY, cardW, cardH);
  ctx.strokeStyle = "#D4AF37";
  ctx.lineWidth = 6;
  ctx.stroke();

  drawCuspedArchCard(ctx, cardX + 20, cardY + 20, cardW - 40, cardH - 40);
  ctx.strokeStyle = "rgba(212, 175, 55, 0.5)";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Top jewel dot
  ctx.fillStyle = "#D4AF37";
  ctx.beginPath();
  ctx.arc(W / 2, cardY + 46, 6, 0, Math.PI * 2);
  ctx.fill();

  // Blessing Line
  ctx.fillStyle = "#7A4B24";
  ctx.font = "bold 22px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(blessing.toUpperCase().slice(0, 60), W / 2, cardY + 115);

  // 4. Couple Illustration + Flanking Gold Leaf Sprigs
  const imgR = 115;
  const imgCY = cardY + 275;
  drawGoldLeafSprig(ctx, W / 2 - 145, imgCY + 4, -1);
  drawGoldLeafSprig(ctx, W / 2 + 145, imgCY + 4, 1);

  if (coupleImg) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, imgCY, imgR, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(coupleImg, W / 2 - imgR, imgCY - imgR, imgR * 2, imgR * 2);
    ctx.restore();

    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(W / 2, imgCY, imgR, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 5. Calligraphic Couple Names + Parents
  ctx.fillStyle = "#5E1423";
  ctx.font = "bold 92px 'Dancing Script', Georgia, cursive";
  ctx.fillText(`${sender}  weds  ${partner}`, W / 2, cardY + 490);

  ctx.fillStyle = "#6E4A35";
  ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(`${groomParents}  •  ${brideParents}`.slice(0, 82), W / 2, cardY + 540);

  // 6. Side-by-Side Date | Venue Bar
  const barY = cardY + 575;
  ctx.strokeStyle = "rgba(212, 175, 55, 0.45)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cardX + 70, barY);
  ctx.lineTo(cardX + cardW - 70, barY);
  ctx.moveTo(cardX + 70, barY + 86);
  ctx.lineTo(cardX + cardW - 70, barY + 86);
  ctx.moveTo(W / 2, barY + 16);
  ctx.lineTo(W / 2, barY + 70);
  ctx.stroke();

  ctx.fillStyle = "#4E1818";
  ctx.font = "bold 24px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText(displayDate, W / 2 - cardW * 0.22, barY + 50);
  ctx.fillText(`${venueName}, ${cityName}`.slice(0, 34), W / 2 + cardW * 0.22, barY + 50);

  // 7. Ceremony Schedule Box with Ritual Badges
  const boxX = cardX + 70;
  const boxY = barY + 116;
  const boxW = cardW - 140;
  const rowH = 112;
  const list = events.slice(0, 4);
  const boxH = list.length * rowH + 24;

  ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
  ctx.beginPath();
  ctx.roundRect(boxX, boxY, boxW, boxH, 26);
  ctx.fill();
  ctx.strokeStyle = "#E2CFAF";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  list.forEach((ev, idx) => {
    const ry = boxY + 14 + idx * rowH;
    if (idx > 0) {
      ctx.strokeStyle = "#F3E8D6";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(boxX + 26, ry);
      ctx.lineTo(boxX + boxW - 26, ry);
      ctx.stroke();
    }

    // Circular badge icon
    ctx.fillStyle = "rgba(78, 24, 24, 0.1)";
    ctx.beginPath();
    ctx.arc(boxX + 54, ry + rowH / 2, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#7A1830";
    ctx.textAlign = "center";
    ctx.font = "bold 20px Georgia, serif";
    ctx.fillText(`0${idx + 1}`, boxX + 54, ry + rowH / 2 + 7);

    // Title & Venue
    ctx.textAlign = "left";
    ctx.fillStyle = "#4E1818";
    ctx.font = "bold 28px 'Playfair Display', Georgia, serif";
    ctx.fillText(ev.title, boxX + 96, ry + 45);

    ctx.fillStyle = "#7D5A44";
    ctx.font = "21px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(`${ev.date}  •  ${ev.venue}`.slice(0, 48), boxX + 96, ry + 80);

    // Time
    ctx.textAlign = "right";
    ctx.fillStyle = "#7A4B24";
    ctx.font = "bold 24px 'Plus Jakarta Sans', sans-serif";
    ctx.fillText(ev.time, boxX + boxW - 34, ry + 62);
  });

  // 8. Gold-Framed Scannable QR Code + Flourishes
  const qrDataUrl = await QRCode.toDataURL(shareUrl, {
    width: 340,
    margin: 1,
    color: { dark: "#3D101A", light: "#FFFFFF" },
  });
  const qrImg = await loadImg(qrDataUrl);
  const qrSize = 248;
  const qrY = boxY + boxH + 46;

  // Flanking gold lines
  ctx.strokeStyle = "#D4AF37";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 260, qrY + qrSize / 2);
  ctx.lineTo(W / 2 - 155, qrY + qrSize / 2);
  ctx.moveTo(W / 2 + 155, qrY + qrSize / 2);
  ctx.lineTo(W / 2 + 260, qrY + qrSize / 2);
  ctx.stroke();

  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(W / 2 - qrSize / 2 - 14, qrY - 14, qrSize + 28, qrSize + 28, 22);
  ctx.fill();
  ctx.strokeStyle = "#D4AF37";
  ctx.lineWidth = 4;
  ctx.stroke();

  if (qrImg) {
    ctx.drawImage(qrImg, W / 2 - qrSize / 2, qrY, qrSize, qrSize);
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "#7A4B24";
  ctx.font = "bold 22px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("SCAN FOR FULL INVITE, MAP & RSVP", W / 2, qrY + qrSize + 58);

  // Footer Brand
  ctx.fillStyle = "rgba(252, 211, 77, 0.78)";
  ctx.font = "600 22px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("lovelink.in", W / 2, H - 54);

  const link = document.createElement("a");
  link.download = `${occasionLabel}-${sender}-${partner}-QR.png`.replace(/\s+/g, "-");
  link.href = canvas.toDataURL("image/png", 1.0);
  link.click();
}

interface WeddingTemplateProps {
  website: WebsiteData;
  nightMode: boolean;
}

const DEFAULT_EVENTS = [
  {
    title: "Haldi & Chooda",
    date: "Day 1 • Morning",
    time: "10:30 AM – 1:30 PM",
    venue: "Lily Pond Courtyard",
    dressCode: "Shades of Marigold & Ivory",
  },
  {
    title: "Mehendi & Sangeet Night",
    date: "Day 1 • Evening",
    time: "7:00 PM Onwards",
    venue: "Durbar Royal Ballroom",
    dressCode: "Indo-Western & Emerald",
  },
  {
    title: "Baraat & Shubh Pheras",
    date: "Wedding Day • Muhurat",
    time: "4:30 PM Baraat • 6:15 PM Pheras",
    venue: "Lotus Mandap, Lakefront",
    dressCode: "Traditional Crimson & Gold",
  },
  {
    title: "Grand Royal Reception",
    date: "Wedding Night",
    time: "8:30 PM Onwards",
    venue: "Mewar Imperial Hall",
    dressCode: "Evening Silk & Sherwani",
  },
];

function formatWeddingTime(raw?: string): string {
  const val = (raw || "").trim();
  if (!val) return "";
  const match24 = val.match(/^(\d{1,2}):(\d{2})$/);
  if (!match24) return val;
  const h24 = Number(match24[1]);
  const mins = match24[2];
  if (Number.isNaN(h24) || h24 < 0 || h24 > 23) return val;
  const period = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mins} ${period}`;
}

function to24HourTime(raw?: string): string {
  const val = (raw || "").trim();
  const match24 = val.match(/^(\d{1,2}):(\d{2})$/);
  if (match24) {
    return `${match24[1].padStart(2, "0")}:${match24[2]}`;
  }
  const match12 = val.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (match12) {
    let h = Number(match12[1]);
    const mins = match12[2];
    const period = match12[3].toUpperCase();
    if (period === "PM" && h < 12) h += 12;
    if (period === "AM" && h === 12) h = 0;
    return `${String(h).padStart(2, "0")}:${mins}`;
  }
  return "17:00";
}

function useWeddingCountdown(targetDateStr: string, targetTimeStr?: string) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    passed: false,
  });

  useEffect(() => {
    const dateOnly = (targetDateStr || "").split("|")[0].trim();
    const hhmm = to24HourTime(targetTimeStr);
    const compute = () => {
      if (!dateOnly) return;
      const target = new Date(`${dateOnly}T${hhmm}:00`).getTime();
      if (Number.isNaN(target)) return;
      const diff = target - Date.now();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, passed: true });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        passed: false,
      });
    };

    compute();
    const timer = setInterval(compute, 1000);
    return () => clearInterval(timer);
  }, [targetDateStr, targetTimeStr]);

  return timeLeft;
}

function ScratchDateTile({
  value,
  label,
  onReveal,
}: {
  value: string;
  label: string;
  onReveal?: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const scratchingRef = useRef(false);
  const strokesRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const w = (canvas.width = 220);
    const h = (canvas.height = 220);

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, "#FCE9B8");
    grad.addColorStop(0.5, "#E5BD70");
    grad.addColorStop(1, "#C99642");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, 14, 0, Math.PI * 2);
    ctx.fill();
  }, [revealed]);

  const reveal = async () => {
    if (revealed) return;
    setRevealed(true);
    onReveal?.();
    try {
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 35,
        spread: 55,
        origin: { y: 0.65 },
        colors: ["#FCE9B8", "#D4AF37", "#e9d5ff"],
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
    ctx.arc(x, y, 26, 0, Math.PI * 2);
    ctx.fill();
    strokesRef.current += 1;
    if (strokesRef.current >= 10) reveal();
  };

  return (
    <div className="flex flex-col items-center">
      <div
        onClick={() => !revealed && strokesRef.current === 0 && reveal()}
        className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-2xl border border-purple-300/35 bg-white/10 shadow-[0_12px_30px_rgba(0,0,0,0.35)] backdrop-blur-sm sm:h-28 sm:w-28"
      >
        <span className="px-2 text-center font-serif text-xl font-bold text-white sm:text-2xl">
          {value}
        </span>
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
            className="absolute inset-0 h-full w-full cursor-pointer rounded-2xl"
          />
        )}
      </div>
      <span className="mt-2 text-[10px] font-bold uppercase tracking-[0.2em] text-purple-200/80">
        {label}
      </span>
    </div>
  );
}

export function WeddingTemplate({ website, nightMode }: WeddingTemplateProps) {
  const [downloadingCard, setDownloadingCard] = useState(false);
  const [downloadedCard, setDownloadedCard] = useState(false);
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [shareUrl, setShareUrl] = useState(`https://www.lovelink.in/s/${website.slug}`);

  // Interactive RSVP state
  const [guestName, setGuestName] = useState("");
  const [guestCount, setGuestCount] = useState("2 Guests");
  const [attendingWhich, setAttendingWhich] = useState("All Ceremonies");
  const [guestBlessing, setGuestBlessing] = useState("");
  const [rsvpSent, setRsvpSent] = useState(false);

  const venueName =
    website.extraData?.weddingVenue?.trim() || "The Taj Lake Palace Courtyard";
  const cityName = website.extraData?.weddingCity?.trim() || "Udaipur, Rajasthan";
  const fullAddress =
    website.extraData?.weddingAddress?.trim() || `${venueName}, ${cityName}`;
  const blessing =
    website.extraData?.weddingBlessing?.trim() ||
    "With the blessings of our parents & elders";
  const groomParents =
    website.extraData?.groomParents?.trim() ||
    "S/o Smt. & Shri Sharma Family";
  const brideParents =
    website.extraData?.brideParents?.trim() ||
    "D/o Smt. & Shri Mehta Family";
  const travelNote =
    website.extraData?.travelNote?.trim() ||
    "Nearest airport & railway station transfers are easily available via cab or hotel shuttle.";

  const rawEvents =
    website.extraData?.weddingEvents && website.extraData.weddingEvents.length > 0
      ? website.extraData.weddingEvents
      : DEFAULT_EVENTS;
  const events = rawEvents.map((ev) => ({
    ...ev,
    time: formatWeddingTime(ev.time),
  }));

  const rawMapUrl = website.extraData?.weddingMapUrl?.trim() || "";
  const mapQuery = encodeURIComponent(`${venueName}, ${cityName}`);
  const mapUrl =
    rawMapUrl || `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  const coordsMatch = rawMapUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
  const embedQuery = coordsMatch
    ? `${coordsMatch[1]},${coordsMatch[2]}`
    : mapQuery;
  const embedMapUrl = `https://maps.google.com/maps?q=${embedQuery}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const parsedDate = formatSpecialDate(website.specialDate);
  const rawDisplayDate = parsedDate?.formattedDate || website.specialDate;
  const occasionLabel = parsedDate?.occasion && parsedDate.occasion !== "Special Day"
    ? parsedDate.occasion
    : "Wedding";
  const weddingTime = formatWeddingTime(website.extraData?.weddingTime);
  const displayDate = weddingTime
    ? `${rawDisplayDate} • ${weddingTime}`
    : rawDisplayDate;
  const countdown = useWeddingCountdown(
    website.specialDate,
    website.extraData?.weddingTime
  );

  useEffect(() => {
    const resolvedUrl =
      typeof window !== "undefined"
        ? `${window.location.origin}/s/${website.slug}`
        : `https://www.lovelink.in/s/${website.slug}`;
    setShareUrl(resolvedUrl);
    QRCode.toDataURL(resolvedUrl, {
      width: 220,
      margin: 1,
      color: { dark: "#3D101A", light: "#FFFFFF" },
    })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [website.slug]);

  const couplePhotos =
    website.photos.length > 0
      ? website.photos
      : [
          "/images/wedding/wedding-couple.webp",
          "/images/wedding/wedding-mandap.webp",
          "/images/wedding/wedding-invite.webp",
        ];
  const couplePortrait =
    website.extraData?.weddingPortrait?.trim() ||
    "/images/wedding/wedding-cartoon-couple.webp";

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${venueName}, ${fullAddress}`);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2200);
    } catch {
      // ignore
    }
  };

  const handleSendRsvp = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPhone = (website.extraData?.rsvpPhone || "").replace(/\D/g, "");
    const messageText = `Namaste ${website.names.sender} & ${website.names.partner}! ✨\n\nRSVP Confirmation:\n• Name: ${guestName.trim() || "Family Guest"}\n• Party Size: ${guestCount}\n• Attending: ${attendingWhich}${guestBlessing.trim() ? `\n• Blessings: "${guestBlessing.trim()}"` : ""}\n\nLooking forward to celebrating with you! ❤️`;

    if (cleanPhone) {
      window.open(
        `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText)}`,
        "_blank",
        "noopener,noreferrer"
      );
    }
    setRsvpSent(true);
    setTimeout(() => setRsvpSent(false), 4000);
  };

  return (
    <div className="space-y-8">
      {/* 1. Royal Shubh Vivah Crest & Invitation Card */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className={`relative overflow-hidden rounded-[2.25rem] border-2 shadow-2xl ${
          nightMode
            ? "border-amber-400/40 bg-gradient-to-b from-[#260912] to-[#19050B] text-amber-50"
            : "border-[#D4AF37]/60 bg-gradient-to-b from-[#FCF8F0] to-[#F7EFE1] text-[#2A1118] shadow-[#4E1818]/15"
        }`}
      >
        {/* Double Gold Foil Ornamental Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-[1.75rem] border border-[#D4AF37]/45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-4 rounded-[1.5rem] border border-[#D4AF37]/20"
        />

        {/* Floating Gold Dust & Rose Petal Shimmer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          {[
            { left: "12%", delay: 0, dur: 7, size: "h-2 w-2", color: "bg-amber-300/65" },
            { left: "28%", delay: 1.4, dur: 8.5, size: "h-2.5 w-2.5", color: "bg-rose-400/50" },
            { left: "52%", delay: 0.6, dur: 6.8, size: "h-1.5 w-1.5", color: "bg-amber-200/75" },
            { left: "74%", delay: 2.1, dur: 8, size: "h-2.5 w-2.5", color: "bg-rose-300/55" },
            { left: "88%", delay: 1.1, dur: 7.4, size: "h-2 w-2", color: "bg-amber-300/65" },
          ].map((p, i) => (
            <motion.span
              key={i}
              style={{ left: p.left }}
              initial={{ y: -20, opacity: 0, rotate: 0 }}
              animate={{
                y: [0, 380],
                x: [0, i % 2 === 0 ? 18 : -18, 0],
                opacity: [0, 0.9, 0],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: p.dur,
                delay: p.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className={`absolute top-44 rounded-full ${p.size} ${p.color} blur-[0.5px]`}
            />
          ))}
        </div>

        {/* Top Illuminated Royal Jharokha Arch & Diya Hero */}
        <div className="relative mx-auto w-full overflow-hidden bg-[#120D1D]">
          <div className="relative mx-auto aspect-[3/4] max-h-[540px] w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/wedding/jharokha-diya-hero.webp"
              alt="Royal Indian palace Jharokha arch with glowing diya"
              className="h-full w-full object-cover object-center"
            />
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0.65 }}
              animate={{ opacity: [0.25, 0.08, 0.22] }}
              transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_78%,rgba(255,190,90,0.28),rgba(10,8,20,0.65)_70%)]"
            />

            {/* Couple Names & Date Inside the Dark Arch */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
              className="absolute inset-x-0 top-[23%] flex flex-col items-center px-6 text-center text-[#FAF6F0]"
            >
              <p className="font-serif text-xs italic tracking-wide text-[#F6E3B4]/90 sm:text-sm">
                Welcome to the wedding of
              </p>
              <h2 className="mt-2 font-script text-3xl font-bold leading-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] sm:text-5xl">
                {website.names.sender}
              </h2>
              <span className="my-0.5 font-script text-xl text-[#F2CA7E]">
                &amp;
              </span>
              <h2 className="font-script text-3xl font-bold leading-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)] sm:text-5xl">
                {website.names.partner}
              </h2>

              <div className="mt-3 flex items-center gap-2 text-[#D4AF37]">
                <span className="h-px w-8 bg-[#D4AF37]/60" />
                <Sparkles className="h-3 w-3" />
                <span className="h-px w-8 bg-[#D4AF37]/60" />
              </div>

              <p className="mt-2.5 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F6E3B4] sm:text-xs">
                {rawDisplayDate}
              </p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/80">
                {cityName}
              </p>
            </motion.div>

            {/* Scroll Down Cue above the Diya */}
            <div className="pointer-events-none absolute inset-x-0 bottom-3 flex flex-col items-center text-white/80">
              <span className="font-script text-xs tracking-wide text-[#F6E3B4]">
                Scroll down
              </span>
              <ChevronDown className="h-3.5 w-3.5 animate-bounce text-[#F6E3B4]" />
            </div>
          </div>
        </div>

        {/* Carved Temple Toran & Hanging Brass Bells Divider */}
        <div
          aria-hidden="true"
          className="relative z-10 -mt-1 w-full overflow-hidden"
        >
          <svg
            viewBox="0 0 800 56"
            className="h-10 w-full sm:h-12"
            preserveAspectRatio="none"
            fill="none"
          >
            {/* Scalloped Temple Arch Band */}
            <path
              d="M0 0 H800 V14 C750 42, 700 42, 650 14 C600 42, 550 42, 500 14 C450 42, 400 42, 350 14 C300 42, 250 42, 200 14 C150 42, 100 42, 50 14 C25 28, 12 28, 0 14 Z"
              fill="#4E1818"
            />
            <path
              d="M0 14 C12 28, 25 28, 50 14 C100 42, 150 42, 200 14 C250 42, 300 42, 350 14 C400 42, 450 42, 500 14 C550 42, 600 42, 650 14 C700 42, 750 42, 800 14"
              stroke="#D4AF37"
              strokeWidth="2.5"
            />
            {/* Hanging Temple Bells */}
            {[125, 275, 425, 575, 725].map((cx) => (
              <g key={cx}>
                <line
                  x1={cx}
                  y1="30"
                  x2={cx}
                  y2="41"
                  stroke="#D4AF37"
                  strokeWidth="1.5"
                />
                <path
                  d={`M${cx - 5} 49 C${cx - 5} 43, ${cx - 2} 41, ${cx} 41 C${cx + 2} 41, ${cx + 5} 43, ${cx + 5} 49 Z`}
                  fill="#D4AF37"
                />
                <circle cx={cx} cy="51" r="1.5" fill="#9E2A3B" />
              </g>
            ))}
          </svg>
        </div>

        <div className="relative z-10 overflow-hidden px-6 pb-10 pt-5 text-center sm:px-12">
          {/* Royal Floral & Temple-Arch Parchment Background */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/wedding/wedding-parchment-bg.webp"
            alt=""
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover ${
              nightMode ? "opacity-15 mix-blend-soft-light" : "opacity-80"
            }`}
          />
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-0 -z-10 ${
              nightMode
                ? "bg-gradient-to-b from-[#260912]/70 via-transparent to-[#19050B]/80"
                : "bg-gradient-to-b from-[#FCF8F0]/45 via-[#FCF8F0]/25 to-[#F7EFE1]/45"
            }`}
          />

          {/* Delicate Top Gold Ornamental Flourish */}
          <div
            aria-hidden="true"
            className="mx-auto mb-4 mt-2 flex w-40 items-center justify-center gap-2 text-[#D4AF37]"
          >
            <span className="h-px flex-1 bg-gradient-to-r from-transparent to-[#D4AF37]" />
            <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
            <span className="h-px flex-1 bg-gradient-to-l from-transparent to-[#D4AF37]" />
          </div>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className={`text-xs font-bold uppercase tracking-[0.2em] ${
              nightMode ? "text-amber-300" : "text-[#8A5A2B]"
            }`}
          >
            {blessing}
          </motion.p>

          {/* Stylish Calligraphic Name-Write Reveal */}
          <div className="mt-4 flex flex-col items-center">
            <h2 className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-1 font-serif text-4xl font-bold tracking-tight sm:text-6xl">
              <motion.span
                initial={{ clipPath: "inset(0 100% 0 0)", opacity: 0.4 }}
                animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
                className="inline-block bg-gradient-to-r from-[#4E1818] via-[#8A1C33] to-[#B07D2B] bg-clip-text text-transparent dark:from-amber-100 dark:via-amber-300 dark:to-rose-200"
                style={
                  nightMode
                    ? {
                        backgroundImage:
                          "linear-gradient(90deg, #FEF3C7 0%, #FCD34D 50%, #FDE68A 100%)",
                      }
                    : {
                        backgroundImage:
                          "linear-gradient(90deg, #3D101A 0%, #8A1C33 55%, #A67428 100%)",
                      }
                }
              >
                {website.names.sender}
              </motion.span>

              <motion.span
                initial={{ scale: 0.6, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ duration: 0.65, delay: 0.75, type: "spring" }}
                className="font-script text-3xl text-[#A82039] sm:text-5xl"
              >
                weds
              </motion.span>

              <motion.span
                initial={{ clipPath: "inset(0 100% 0 0)", opacity: 0.4 }}
                animate={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1], delay: 1.05 }}
                className="inline-block bg-clip-text text-transparent"
                style={
                  nightMode
                    ? {
                        backgroundImage:
                          "linear-gradient(90deg, #FDE68A 0%, #FCD34D 50%, #FEF3C7 100%)",
                      }
                    : {
                        backgroundImage:
                          "linear-gradient(90deg, #A67428 0%, #8A1C33 50%, #3D101A 100%)",
                      }
                }
              >
                {website.names.partner}
              </motion.span>
            </h2>

            {/* Self-Drawing Gold Calligraphic Flourish */}
            <svg
              viewBox="0 0 260 22"
              className="mt-2 h-4 w-52 sm:w-64"
              fill="none"
              aria-hidden="true"
            >
              <motion.path
                d="M8 12 C60 2, 100 20, 130 11 C160 2, 200 20, 252 10"
                stroke="#D4AF37"
                strokeWidth="2"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 1.2, delay: 1.35, ease: "easeInOut" }}
              />
            </svg>
          </div>

          {/* Family Lineage */}
          <div
            className={`mt-3 flex flex-col items-center justify-center gap-1 text-xs font-medium sm:flex-row sm:gap-4 ${
              nightMode ? "text-amber-100/80" : "text-[#5C3A21]"
            }`}
          >
            <span>{groomParents}</span>
            <span className="hidden text-[#D4AF37] sm:inline">✦</span>
            <span>{brideParents}</span>
          </div>

          <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-[#D4AF37]/45 bg-white/85 px-5 py-2 text-xs font-semibold text-[#4E1818] shadow-sm">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-[#8A5A2B]" />
              {displayDate}
            </span>
            <span className="text-[#D4AF37]">•</span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#8A5A2B]" />
              {cityName}
            </span>
          </div>

          {/* Personal Invitation Note */}
          <p
            className={`mx-auto mt-6 max-w-2xl whitespace-pre-line font-serif text-base italic leading-relaxed sm:text-lg ${
              nightMode ? "text-amber-100/90" : "text-[#3D101A]/85"
            }`}
          >
            &ldquo;{website.message}&rdquo;
          </p>

          {/* Live Royal Gold-Foil Countdown */}
          {!countdown.passed && (
            <div className="mx-auto mt-8 grid max-w-md grid-cols-4 gap-2.5 sm:gap-3">
              {[
                { label: "Days", value: countdown.days },
                { label: "Hours", value: countdown.hours },
                { label: "Mins", value: countdown.minutes },
                { label: "Secs", value: countdown.seconds },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`rounded-2xl border px-2 py-3 shadow-sm ${
                    nightMode
                      ? "border-amber-400/35 bg-white/5"
                      : "border-[#D4AF37]/45 bg-white"
                  }`}
                >
                  <p className="font-serif text-xl font-bold text-[#7A1830] sm:text-2xl">
                    {String(item.value).padStart(2, "0")}
                  </p>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-[#8A5A2B]">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Cute Royal Storybook Bride & Groom Medallion (Centered cleanly in card) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="mx-auto mt-8 flex flex-col items-center pb-2"
          >
            <div className="relative flex items-center justify-center gap-3">
              <svg viewBox="0 0 60 28" className="hidden h-7 w-14 text-[#C99E32] sm:block" fill="none" aria-hidden="true">
                <path d="M56 20 C42 18, 28 14, 10 8" stroke="currentColor" strokeWidth="1.4" />
                <path d="M40 16 C36 8, 28 8, 30 14 Z M26 12 C22 5, 14 6, 17 11 Z M46 18 C48 24, 38 25, 38 19 Z" fill="currentColor" fillOpacity="0.65" />
              </svg>

              <div className="h-52 w-52 overflow-hidden rounded-full border-2 border-[#D4AF37]/70 bg-[#FAF3E6] p-1.5 shadow-xl sm:h-60 sm:w-60">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={couplePortrait}
                  alt={`${website.names.sender} and ${website.names.partner} wedding portrait`}
                  className="h-full w-full rounded-full object-cover"
                />
              </div>

              <svg viewBox="0 0 60 28" className="hidden h-7 w-14 scale-x-[-1] text-[#C99E32] sm:block" fill="none" aria-hidden="true">
                <path d="M56 20 C42 18, 28 14, 10 8" stroke="currentColor" strokeWidth="1.4" />
                <path d="M40 16 C36 8, 28 8, 30 14 Z M26 12 C22 5, 14 6, 17 11 Z M46 18 C48 24, 38 25, 38 19 Z" fill="currentColor" fillOpacity="0.65" />
              </svg>
            </div>
            <p className="mt-3 font-script text-xl text-[#7A1830]">
              Save the Date • {website.names.sender} &amp; {website.names.partner} ♡
            </p>
          </motion.div>
        </div>
      </motion.section>

      {/* 1B. Interactive Scratch-to-Reveal Wedding Date (DAY | MONTH | YEAR) */}
      {(() => {
        const dateOnly = (website.specialDate || "").split("|")[0].trim();
        const parsedDate = dateOnly ? new Date(`${dateOnly}T12:00:00`) : null;
        const isValid = parsedDate && !Number.isNaN(parsedDate.getTime());
        const dayVal = isValid ? String(parsedDate.getDate()) : "18";
        const monthVal = isValid
          ? parsedDate.toLocaleDateString("en-IN", { month: "long" })
          : "February";
        const yearVal = isValid ? String(parsedDate.getFullYear()) : "2027";

        const handleDownloadIcs = () => {
          const ymd = isValid
            ? `${yearVal}${String(parsedDate.getMonth() + 1).padStart(2, "0")}${String(
                parsedDate.getDate()
              ).padStart(2, "0")}`
            : "20270218";
          const ics = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "BEGIN:VEVENT",
            `DTSTART:${ymd}T180000`,
            `DTEND:${ymd}T230000`,
            `SUMMARY:${website.names.sender} & ${website.names.partner} Wedding`,
            `LOCATION:${fullAddress}`,
            "END:VEVENT",
            "END:VCALENDAR",
          ].join("\r\n");
          const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `${website.names.sender}-${website.names.partner}-wedding.ics`;
          a.click();
          URL.revokeObjectURL(url);
        };

        return (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            className="overflow-hidden rounded-[2rem] border border-[#D4AF37]/45 bg-gradient-to-b from-[#231942] via-[#2B1D4E] to-[#1D1436] p-7 text-center text-[#FAF6F0] shadow-2xl sm:p-10"
          >
            <p className="font-script text-3xl font-bold text-white sm:text-4xl">
              The Date
            </p>
            <div className="mx-auto my-2 flex items-center justify-center gap-2 text-[#E5BD70]">
              <span className="h-px w-10 bg-[#E5BD70]/50" />
              <Sparkles className="h-3.5 w-3.5" />
              <span className="h-px w-10 bg-[#E5BD70]/50" />
            </div>
            <p className="text-xs font-semibold tracking-wide text-[#F3DCA4]">
              ✦ Scratch to reveal the date ✦
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <ScratchDateTile value={dayVal} label="DAY" />
              <ScratchDateTile value={monthVal} label="MONTH" />
              <ScratchDateTile value={yearVal} label="YEAR" />
            </div>

            <p className="mt-6 font-serif text-sm text-purple-100/85">
              {rawDisplayDate} • {weddingTime} • {venueName}, {cityName}
            </p>

            <button
              type="button"
              onClick={handleDownloadIcs}
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#F3DCA4] underline underline-offset-4 hover:text-white"
            >
              <Calendar className="h-3.5 w-3.5" />
              Add to Calendar
            </button>
          </motion.section>
        );
      })()}

      {/* 1C. Editorial Sacred Vows & Dress Code Moodboard */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        className="overflow-hidden rounded-[2rem] border-2 border-[#D4AF37]/45 bg-white shadow-xl"
      >
        <div className="grid lg:grid-cols-12">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F5EFE6] lg:col-span-6 lg:aspect-auto lg:min-h-[340px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/wedding/royal-rings-invitation.webp"
              alt="Royal wedding rings and silk stationery"
              width={960}
              height={720}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8A5A2B]">
                Two Families, One Forever
              </p>
              <h3 className="mt-2 font-serif text-2xl font-bold text-[#4E1818] sm:text-3xl">
                With Love &amp; Blessings
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#2A1118]/80">
                {website.message}
              </p>
            </div>

            <div className="mt-6 border-t border-[#EDE0D6] pt-5">
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#8A5A2B]">
                Celebration Dress Palette
              </p>
              <div className="mt-3 grid grid-cols-3 gap-2.5 text-center text-[11px] font-semibold text-[#4E1818]">
                <div className="rounded-xl border border-[#EDE0D6] bg-[#FAF6F0] p-2.5">
                  <span className="mx-auto mb-1.5 block h-5 w-5 rounded-full bg-[#F59E0B] ring-2 ring-[#F59E0B]/30" />
                  Marigold
                </div>
                <div className="rounded-xl border border-[#EDE0D6] bg-[#FAF6F0] p-2.5">
                  <span className="mx-auto mb-1.5 block h-5 w-5 rounded-full bg-[#065F46] ring-2 ring-[#065F46]/30" />
                  Emerald
                </div>
                <div className="rounded-xl border border-[#EDE0D6] bg-[#FAF6F0] p-2.5">
                  <span className="mx-auto mb-1.5 block h-5 w-5 rounded-full bg-[#7A1830] ring-2 ring-[#7A1830]/30" />
                  Royal Crimson
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 2. Wedding Ceremonies & Muhurat Schedule */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        className={`rounded-[2rem] border-2 p-6 shadow-xl sm:p-10 ${
          nightMode
            ? "border-amber-500/30 bg-[#240B14]/95 text-amber-50"
            : "border-[#D4AF37]/40 bg-[#FCF8F0] text-[#2A1118]"
        }`}
      >
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8A5A2B]">
            Celebration Itinerary
          </p>
          <h3 className="mt-1.5 font-serif text-2xl font-bold sm:text-3xl">
            Wedding Ceremonies &amp; Muhurat
          </h3>
          <p className="mt-1.5 text-xs text-[#6E4A35] sm:text-sm">
            Every ritual is a memory — join us in celebrating each milestone.
          </p>
        </div>

        <div className="mt-7 grid gap-5 sm:grid-cols-2">
          {events.map((ev, idx) => {
            const titleLower = ev.title.toLowerCase();
            const ceremonyImg =
              titleLower.includes("haldi") || titleLower.includes("chooda")
                ? "/images/wedding/ceremony-haldi.webp"
                : titleLower.includes("mehendi") || titleLower.includes("sangeet")
                ? "/images/wedding/ceremony-sangeet.webp"
                : titleLower.includes("reception") || titleLower.includes("walima")
                ? "/images/wedding/ceremony-reception.webp"
                : "/images/wedding/ceremony-pheras.webp";

            return (
              <motion.div
                key={`${ev.title}-${idx}`}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -3 }}
                className={`relative overflow-hidden rounded-2xl border shadow-sm transition-shadow hover:shadow-md ${
                  nightMode
                    ? "border-amber-400/25 bg-white/5"
                    : "border-[#E3CFAF] bg-white"
                }`}
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F5EFE6]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={ceremonyImg}
                    alt={`${ev.title} celebration`}
                    width={960}
                    height={540}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#D4AF37]/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#8A5A2B]">
                    0{idx + 1} • {ev.date}
                  </span>
                  <h4
                    className={`mt-2 font-serif text-lg font-bold ${
                      nightMode ? "text-amber-100" : "text-[#4E1818]"
                    }`}
                  >
                    {ev.title}
                  </h4>
                </div>
                <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#4E1818]/10 text-[#7A1830]">
                  <Heart className="h-4 w-4" />
                </span>
              </div>
              <div
                className={`mt-3 space-y-1.5 text-xs font-medium ${
                  nightMode ? "text-amber-100/80" : "text-[#3D101A]/75"
                }`}
              >
                <p className="flex items-center gap-2">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-[#8A5A2B]" />
                  <span>{ev.time}</span>
                </p>
                <p className="flex items-center gap-2">
                  <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8A5A2B]" />
                  <span>{ev.venue}</span>
                </p>
                {ev.dressCode && (
                  <p className="flex items-center gap-2">
                    <Shirt className="h-3.5 w-3.5 shrink-0 text-[#8A5A2B]" />
                    <span>Attire: {ev.dressCode}</span>
                  </p>
                )}
              </div>
            </div>
          </motion.div>
            );
          })}
        </div>
      </motion.section>

      {/* 3. Royal Venue, Live Interactive Map & Travel Guide */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        className={`overflow-hidden rounded-[2rem] border-2 shadow-xl ${
          nightMode
            ? "border-amber-500/30 bg-[#240B14]/95 text-amber-50"
            : "border-[#D4AF37]/45 bg-white text-[#2A1118]"
        }`}
      >
        {/* Panoramic Sunset Palace Venue Banner */}
        <div className="relative aspect-[16/7] w-full overflow-hidden bg-[#240610]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/wedding/udaipur-palace-sunset.webp"
            alt={`${venueName} sunset view`}
            width={1080}
            height={608}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-6 right-6 text-[#FAF6F0]">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#F6E3B4]">
              Destination Venue
            </p>
            <p className="font-serif text-xl font-bold sm:text-2xl">
              {venueName}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-12">
          {/* Venue & Travel Details */}
          <div className="flex flex-col justify-between p-6 sm:p-9 lg:col-span-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8A5A2B]">
                Location &amp; Directions
              </p>
              <h3 className="mt-1.5 font-serif text-2xl font-bold text-[#4E1818] sm:text-3xl">
                {venueName}
              </h3>
              <p className="mt-1 text-sm font-semibold text-[#7A1830]">
                {cityName}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-[#2A1118]/75">
                {fullAddress}
              </p>

              <div className="mt-5 rounded-2xl border border-[#E8D9C5] bg-[#FAF6F0] p-4 text-xs leading-relaxed text-[#4E1818]/85">
                <p className="mb-1 flex items-center gap-1.5 font-bold uppercase tracking-wider text-[#8A5A2B]">
                  <Plane className="h-3.5 w-3.5" />
                  Travel &amp; Arrival Guide
                </p>
                <p>{travelNote}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-2.5">
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-romantic px-5 py-2.5 text-xs font-bold text-[#FAF6F0] shadow-md transition-transform hover:scale-[1.02]"
              >
                <Navigation className="h-3.5 w-3.5" />
                Open in Google Maps
              </a>
              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#DECFC0] bg-[#FAF6F0] px-4 py-2.5 text-xs font-bold text-[#4E1818] transition-colors hover:bg-[#F1E6DB]"
              >
                {copiedAddress ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" />
                    Address Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy Address
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Embedded Google Map */}
          <div className="min-h-[280px] border-t border-[#E8D9C5] bg-[#F5EFE6] lg:col-span-6 lg:border-l lg:border-t-0">
            <iframe
              title={`Map of ${venueName}`}
              src={embedMapUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-full min-h-[280px] w-full border-0"
            />
          </div>
        </div>
      </motion.section>

      {/* 4. Couple Portraits & Wedding Gallery */}
      <MemorySlideshow
        photos={couplePhotos}
        partnerName={`${website.names.sender} & ${website.names.partner}`}
      />

      {/* 5. Interactive Guest RSVP & Blessings */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        className={`overflow-hidden rounded-[2rem] border-2 shadow-xl ${
          nightMode
            ? "border-amber-500/30 bg-[#240B14]/95 text-amber-50"
            : "border-[#D4AF37]/45 bg-[#FCF8F0] text-[#2A1118]"
        }`}
      >
        {/* Warm Indian Hospitality Banner */}
        <div className="relative h-44 w-full overflow-hidden bg-[#2B0710] sm:h-52">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/wedding/mithai-rsvp-flatlay.webp"
            alt="Royal Indian wedding hospitality and RSVP sweets"
            width={1080}
            height={608}
            loading="lazy"
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#FCF8F0] via-black/20 to-transparent" />
        </div>

        <div className="p-6 pt-3 sm:p-10 sm:pt-4">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#8A5A2B]">
            Kindly Respond
          </p>
          <h3 className="mt-1.5 font-serif text-2xl font-bold sm:text-3xl">
            Confirm Your Presence (RSVP)
          </h3>
          <p className="mt-1.5 text-xs text-[#6E4A35] sm:text-sm">
            Let our families know you&apos;re coming so we can welcome you warmly.
          </p>

          <form onSubmit={handleSendRsvp} className="mt-6 space-y-3 text-left">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="rsvp-name"
                  className="mb-1 block text-xs font-semibold text-[#4E1818]"
                >
                  Your Name / Family Name
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="e.g. Rohan & Family"
                  className="min-h-[44px] w-full rounded-xl border border-[#DFCFC3] bg-white px-3.5 text-sm text-[#2A1118] outline-none focus:border-[#7A1830]"
                />
              </div>

              <div>
                <label
                  htmlFor="rsvp-guests"
                  className="mb-1 block text-xs font-semibold text-[#4E1818]"
                >
                  Number of Guests
                </label>
                <div className="relative">
                  <Users className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-[#8A5A2B]" />
                  <select
                    id="rsvp-guests"
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-[#DFCFC3] bg-white pl-9 pr-3 text-sm text-[#2A1118] outline-none focus:border-[#7A1830]"
                  >
                    <option>1 Guest</option>
                    <option>2 Guests</option>
                    <option>3 Guests</option>
                    <option>4 Guests</option>
                    <option>5+ Family Members</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="rsvp-events"
                className="mb-1 block text-xs font-semibold text-[#4E1818]"
              >
                Events Attending
              </label>
              <select
                id="rsvp-events"
                value={attendingWhich}
                onChange={(e) => setAttendingWhich(e.target.value)}
                className="min-h-[44px] w-full rounded-xl border border-[#DFCFC3] bg-white px-3.5 text-sm text-[#2A1118] outline-none focus:border-[#7A1830]"
              >
                <option>All Ceremonies (Haldi, Sangeet, Pheras &amp; Reception)</option>
                <option>Shubh Pheras &amp; Grand Reception</option>
                <option>Grand Reception Only</option>
                <option>Sending Blessings From Afar</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="rsvp-blessing"
                className="mb-1 block text-xs font-semibold text-[#4E1818]"
              >
                Blessings or Note for the Couple (Optional)
              </label>
              <input
                id="rsvp-blessing"
                type="text"
                value={guestBlessing}
                onChange={(e) => setGuestBlessing(e.target.value)}
                placeholder="Wishing you both a lifetime of happiness!"
                className="min-h-[44px] w-full rounded-xl border border-[#DFCFC3] bg-white px-3.5 text-sm text-[#2A1118] outline-none focus:border-[#7A1830]"
              />
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition-transform hover:scale-[1.01] active:scale-[0.99]"
            >
              <MessageCircle className="h-4 w-4 fill-white" />
              {rsvpSent ? "RSVP Ready — Thank You! ❤️" : "Send RSVP on WhatsApp"}
            </button>
          </form>
        </div>
        </div>
      </motion.section>

      {/* 6. Complete Royal Wedding Invitation Card with Scannable QR & Share */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        className="relative overflow-hidden rounded-[2.25rem] border-2 border-[#D4AF37]/65 bg-[#2A060E] px-4 py-12 text-[#FAF6F0] shadow-2xl sm:px-8 sm:py-14"
      >
        {/* Lush Floral, Lantern & Palace Backdrop */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/wedding/wedding-card-backdrop.webp"
          alt="Royal wedding floral and lantern backdrop"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1E040A]/55 via-[#2B0710]/35 to-[#1A0308]/80"
        />

        <div className="relative z-10 mx-auto max-w-4xl text-center">
          <div className="mx-auto mb-2 flex items-center justify-center gap-1 text-[#FCD34D]">
            <Heart className="h-4 w-4" />
            <Heart className="-ml-2 h-4 w-4" />
          </div>
          <h3 className="font-serif text-2xl font-bold tracking-tight text-[#FAF6F0] drop-shadow sm:text-4xl">
            Official {occasionLabel} QR Card
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-xs text-rose-100/85 sm:text-sm">
            Includes all ceremony timings, venue details, and a scannable QR
            code so guests can open the full invite, map &amp; RSVP in 1 tap.
          </p>

          <div className="relative mt-8 flex items-center justify-center gap-6">
            {/* Left Desktop Editorial Flourish */}
            <div className="hidden w-36 flex-col items-center text-center lg:flex">
              <p className="font-script text-xl leading-snug text-amber-100/90">
                Two Hearts...
                <br />
                One Beautiful Journey...
              </p>
              <div className="mt-2 flex w-24 items-center gap-1.5 text-[#D4AF37]">
                <span className="h-px flex-1 bg-[#D4AF37]/60" />
                <Heart className="h-3 w-3 text-amber-200" />
                <span className="h-px flex-1 bg-[#D4AF37]/60" />
              </div>
            </div>

            {/* Cusped Mughal / Temple Jharokha Arch Ivory Invitation Card */}
            <div className="relative w-full max-w-[460px]">
              {/* Top Cusped Temple Arch Crown */}
              <svg
                viewBox="0 0 460 54"
                className="block w-full drop-shadow-md"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M20 54 C20 34, 48 30, 68 24 C110 24, 145 14, 180 10 C205 6, 222 2, 230 0 C238 2, 255 6, 280 10 C315 14, 350 24, 392 24 C412 30, 440 34, 440 54 Z"
                  fill="#FCF7EC"
                  stroke="#D4AF37"
                  strokeWidth="2.5"
                />
                <path
                  d="M32 54 C32 39, 56 35, 76 30 C115 30, 150 20, 184 16 C206 13, 222 9, 230 7 C238 9, 254 13, 276 16 C310 20, 345 30, 384 30 C404 35, 428 39, 428 54"
                  stroke="#D4AF37"
                  strokeOpacity="0.55"
                  strokeWidth="1.2"
                />
                <circle cx="230" cy="18" r="3" fill="#D4AF37" />
              </svg>

              {/* Main Ivory Parchment Body */}
              <div className="mx-[4.35%] -mt-[1px] overflow-hidden border-x-[2.5px] border-[#D4AF37] bg-gradient-to-b from-[#FCF7EC] via-[#FBF4E5] to-[#F7ECDA] px-2.5 pb-5 pt-1 text-center text-[#2A1118] shadow-[0_24px_60px_rgba(0,0,0,0.6)] sm:px-6">
                <div className="border-x border-[#D4AF37]/45 px-2.5 py-2 sm:px-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A4B24]">
                    {blessing}
                  </p>

                  {/* Cute Couple Illustration Flanked by Gold Botanical Sprigs */}
                  <div className="mt-3 flex items-center justify-center gap-3">
                    <svg viewBox="0 0 60 28" className="h-6 w-12 text-[#C99E32]" fill="none" aria-hidden="true">
                      <path d="M56 20 C42 18, 28 14, 10 8" stroke="currentColor" strokeWidth="1.4" />
                      <path d="M40 16 C36 8, 28 8, 30 14 Z M26 12 C22 5, 14 6, 17 11 Z M46 18 C48 24, 38 25, 38 19 Z" fill="currentColor" fillOpacity="0.65" />
                    </svg>

                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-full border-2 border-[#D4AF37]/75 bg-[#FAF3E6] shadow-md">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={couplePortrait}
                        alt="Couple portrait"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <svg viewBox="0 0 60 28" className="h-6 w-12 scale-x-[-1] text-[#C99E32]" fill="none" aria-hidden="true">
                      <path d="M56 20 C42 18, 28 14, 10 8" stroke="currentColor" strokeWidth="1.4" />
                      <path d="M40 16 C36 8, 28 8, 30 14 Z M26 12 C22 5, 14 6, 17 11 Z M46 18 C48 24, 38 25, 38 19 Z" fill="currentColor" fillOpacity="0.65" />
                    </svg>
                  </div>

                  {/* Calligraphic Couple Names */}
                  <h4 className="mt-2.5 font-script text-4xl font-bold tracking-tight text-[#5E1423] sm:text-5xl">
                    {website.names.sender}{" "}
                    <span className="font-serif text-xl italic text-[#B07D2B] sm:text-2xl">
                      weds
                    </span>{" "}
                    {website.names.partner}
                  </h4>

                  <p className="mt-1 text-[10px] font-medium leading-relaxed text-[#6E4A35]">
                    {groomParents} • {brideParents}
                  </p>

                  {/* Side-by-Side Date & Venue Bar */}
                  <div className="mt-3 grid grid-cols-1 gap-1.5 border-y border-[#D4AF37]/35 py-2 text-[11px] sm:grid-cols-2 sm:gap-2">
                    <div className="flex items-center justify-center gap-1.5 font-semibold text-[#4E1818] sm:border-r sm:border-[#D4AF37]/35 sm:pr-2">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-[#8A5A2B]" />
                      <span>{displayDate}</span>
                    </div>
                    <div className="flex min-w-0 items-center justify-center gap-1.5 font-semibold text-[#4E1818]">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8A5A2B]" />
                      <span className="truncate">
                        {venueName}, {cityName}
                      </span>
                    </div>
                  </div>

                  {/* All Ceremonies with Ritual Icons */}
                  <div className="mt-3.5 space-y-2.5 rounded-2xl border border-[#E2CFAF] bg-white/90 p-2.5 text-left text-[11px] shadow-inner sm:p-3">
                    {events.slice(0, 4).map((ev, i) => {
                      const EventIcon =
                        i === 0
                          ? Sparkles
                          : i === 1
                            ? Users
                            : i === 2
                              ? Heart
                              : Clock;
                      return (
                        <div
                          key={i}
                          className="flex flex-col gap-1 border-b border-[#F3E8D6] pb-2 last:border-b-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-2"
                        >
                          <div className="flex min-w-0 items-start gap-2 sm:items-center">
                            <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#4E1818]/10 text-[#7A1830] sm:mt-0">
                              <EventIcon className="h-3 w-3" />
                            </span>
                            <div className="min-w-0">
                              <p className="font-bold leading-snug text-[#4E1818]">
                                {ev.title}
                              </p>
                              <p className="text-[9.5px] leading-snug text-[#7D5A44]">
                                {ev.date} • {ev.venue}
                              </p>
                            </div>
                          </div>
                          <span className="pl-8 text-[10px] font-semibold text-[#7A4B24] sm:shrink-0 sm:pl-0 sm:text-right sm:text-[11px]">
                            {ev.time}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Gold-Framed QR Code Flanked by Flourishes */}
                  <div className="mt-4 flex flex-col items-center">
                    <div className="flex items-center justify-center gap-3">
                      <span className="hidden h-px w-10 bg-gradient-to-r from-transparent to-[#D4AF37] sm:inline-block" />
                      <div className="rounded-xl border-2 border-[#D4AF37]/75 bg-white p-1.5 shadow-sm">
                        {qrDataUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={qrDataUrl}
                            alt="Wedding invitation QR code"
                            className="h-24 w-24"
                          />
                        ) : (
                          <div className="flex h-24 w-24 items-center justify-center text-[#8A5A2B]">
                            <QrIcon className="h-9 w-9" />
                          </div>
                        )}
                      </div>
                      <span className="hidden h-px w-10 bg-gradient-to-l from-transparent to-[#D4AF37] sm:inline-block" />
                    </div>
                    <div className="mt-2 flex w-full items-center justify-center gap-2 text-[9px] font-bold uppercase tracking-[0.18em] text-[#7A4B24]">
                      <span className="h-px w-8 bg-[#D4AF37]/50" />
                      <span>Scan for Full Invite, Map &amp; RSVP</span>
                      <span className="h-px w-8 bg-[#D4AF37]/50" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Cusped Temple Arch Base */}
              <svg
                viewBox="0 0 460 36"
                className="-mt-[1px] block w-full drop-shadow-md"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M20 0 C20 14, 48 16, 68 20 C110 20, 145 26, 180 28 C205 31, 222 34, 230 36 C238 34, 255 31, 280 28 C315 26, 350 20, 392 20 C412 16, 440 14, 440 0 Z"
                  fill="#F7ECDA"
                  stroke="#D4AF37"
                  strokeWidth="2.5"
                />
              </svg>
            </div>

            {/* Right Desktop Editorial Flourish */}
            <div className="hidden w-36 flex-col items-center text-center lg:flex">
              <p className="font-script text-xl leading-snug text-amber-100/90">
                Join us in
                <br />
                celebrating love!
              </p>
              <div className="mt-2 flex w-24 items-center gap-1.5 text-[#D4AF37]">
                <span className="h-px flex-1 bg-[#D4AF37]/60" />
                <Heart className="h-3 w-3 text-amber-200" />
                <span className="h-px flex-1 bg-[#D4AF37]/60" />
              </div>
            </div>
          </div>

          {/* Download & Share Buttons */}
          <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              disabled={downloadingCard}
              onClick={async () => {
                setDownloadingCard(true);
                try {
                  await downloadRoyalWeddingInvitePng({
                    shareUrl,
                    sender: website.names.sender,
                    partner: website.names.partner,
                    blessing,
                    groomParents,
                    brideParents,
                    displayDate,
                    venueName,
                    cityName,
                    events,
                    portraitUrl: couplePortrait,
                    occasionLabel,
                  });
                  setDownloadedCard(true);
                  setTimeout(() => setDownloadedCard(false), 2500);
                } finally {
                  setDownloadingCard(false);
                }
              }}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border-2 border-[#D4AF37]/80 bg-[#FCF7EC] px-6 py-2.5 text-xs font-bold text-[#4E1818] shadow-xl transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-60 sm:w-auto sm:text-sm"
            >
              {downloadedCard ? (
                <>
                  <Check className="h-4 w-4 text-emerald-700" />
                  Royal Wedding Card Saved!
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  {downloadingCard
                    ? "Generating High-Res Card..."
                    : "Download Wedding Card (PNG)"}
                </>
              )}
            </button>

            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `✨ *${occasionLabel} Invitation* ✨\n\nWith the blessings of our families, *${website.names.sender} & ${website.names.partner}* warmly invite you to join our celebrations on *${displayDate}* at *${venueName}, ${cityName}*.\n\nOpen our royal digital invite, ceremony schedule, Google Maps directions & RSVP here:\n${shareUrl}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border-2 border-[#D4AF37]/60 bg-gradient-to-r from-[#5E1423] to-[#3B0C16] px-6 py-2.5 text-xs font-bold text-[#FAF6F0] shadow-xl transition-transform hover:scale-[1.03] sm:w-auto sm:text-sm"
            >
              <Share2 className="h-4 w-4 text-[#FCD34D]" />
              Share Invite on WhatsApp
            </a>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
