"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { motion } from "framer-motion";
import {
  Calendar,
  Check,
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
}) {
  const W = 1080;
  const H = 1540;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Ivory parchment background
  ctx.fillStyle = "#FCF8F0";
  ctx.fillRect(0, 0, W, H);

  // Outer & Inner Gold/Maroon Royal Borders
  ctx.strokeStyle = "#4E1818";
  ctx.lineWidth = 14;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  ctx.strokeStyle = "#D4AF37";
  ctx.lineWidth = 4;
  ctx.strokeRect(46, 46, W - 92, H - 92);

  // Header band
  ctx.fillStyle = "#4E1818";
  ctx.fillRect(48, 48, W - 96, 118);

  ctx.fillStyle = "#FCD34D";
  ctx.textAlign = "center";
  ctx.font = "bold 24px Georgia, serif";
  ctx.fillText(blessing.slice(0, 56), W / 2, 98);
  ctx.font = "italic 22px Georgia, serif";
  ctx.fillStyle = "#FAF6F0";
  ctx.fillText("ROYAL WEDDING INVITATION", W / 2, 138);

  // Couple Cartoon Illustration
  try {
    const img = new Image();
    img.crossOrigin = "anonymous";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject();
      img.src = "/images/wedding/wedding-cartoon-couple.webp";
    });
    const imgSize = 310;
    const imgX = (W - imgSize) / 2;
    const imgY = 196;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgSize, imgSize, 28);
    ctx.clip();
    ctx.drawImage(img, imgX, imgY, imgSize, imgSize);
    ctx.restore();

    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(imgX, imgY, imgSize, imgSize, 28);
    ctx.stroke();
  } catch {
    // ignore if image fails to load
  }

  // Couple Names
  ctx.fillStyle = "#3D101A";
  ctx.font = "bold 56px Georgia, serif";
  ctx.fillText(`${sender}  weds  ${partner}`, W / 2, 575);

  ctx.fillStyle = "#6E4A35";
  ctx.font = "22px sans-serif";
  ctx.fillText(`${groomParents}  •  ${brideParents}`.slice(0, 78), W / 2, 616);

  // Date & Venue Pill
  ctx.fillStyle = "#F3E8D6";
  ctx.beginPath();
  ctx.roundRect(120, 646, W - 240, 86, 20);
  ctx.fill();
  ctx.strokeStyle = "#D4AF37";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#4E1818";
  ctx.font = "bold 26px Georgia, serif";
  ctx.fillText(displayDate, W / 2, 682);
  ctx.fillStyle = "#7A1830";
  ctx.font = "600 22px sans-serif";
  ctx.fillText(`${venueName}, ${cityName}`.slice(0, 62), W / 2, 714);

  // Ceremonies Schedule
  ctx.fillStyle = "#8A5A2B";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("CELEBRATION ITINERARY", W / 2, 782);

  let y = 812;
  events.slice(0, 4).forEach((ev) => {
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.roundRect(110, y, W - 220, 84, 16);
    ctx.fill();
    ctx.strokeStyle = "#E5D3B3";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.textAlign = "left";
    ctx.fillStyle = "#4E1818";
    ctx.font = "bold 24px Georgia, serif";
    ctx.fillText(ev.title, 140, y + 34);

    ctx.fillStyle = "#6E4A35";
    ctx.font = "20px sans-serif";
    ctx.fillText(`${ev.date}  •  ${ev.venue}`.slice(0, 48), 140, y + 64);

    ctx.textAlign = "right";
    ctx.fillStyle = "#8A5A2B";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText(ev.time, W - 140, y + 48);

    y += 98;
  });

  // Scannable QR Code at Bottom
  const qrDataUrl = await QRCode.toDataURL(shareUrl, {
    width: 240,
    margin: 1,
    color: { dark: "#3D101A", light: "#FFFFFF" },
  });
  const qrImg = new Image();
  await new Promise<void>((resolve) => {
    qrImg.onload = () => resolve();
    qrImg.src = qrDataUrl;
  });

  const qrBoxY = 1222;
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.roundRect(W / 2 - 105, qrBoxY, 210, 210, 20);
  ctx.fill();
  ctx.strokeStyle = "#D4AF37";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.drawImage(qrImg, W / 2 - 92, qrBoxY + 13, 184, 184);

  ctx.textAlign = "center";
  ctx.fillStyle = "#4E1818";
  ctx.font = "bold 21px sans-serif";
  ctx.fillText("Scan QR for Full Invite, Map & RSVP", W / 2, 1464);

  const link = document.createElement("a");
  link.download = `Shubh-Vivah-${sender}-${partner}-QR.png`.replace(/\s+/g, "-");
  link.href = canvas.toDataURL("image/png");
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

function useWeddingCountdown(targetDateStr: string) {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    passed: false,
  });

  useEffect(() => {
    const compute = () => {
      const target = new Date(`${targetDateStr}T17:00:00`).getTime();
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
  }, [targetDateStr]);

  return timeLeft;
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
    "|| श्री गणेशाय नमः || With the blessings of our elders";
  const groomParents =
    website.extraData?.groomParents?.trim() ||
    "S/o Smt. & Shri Sharma Family";
  const brideParents =
    website.extraData?.brideParents?.trim() ||
    "D/o Smt. & Shri Mehta Family";
  const travelNote =
    website.extraData?.travelNote?.trim() ||
    "Nearest airport & railway station transfers are easily available via cab or hotel shuttle.";

  const events =
    website.extraData?.weddingEvents && website.extraData.weddingEvents.length > 0
      ? website.extraData.weddingEvents
      : DEFAULT_EVENTS;

  const mapQuery = encodeURIComponent(`${venueName}, ${cityName}`);
  const mapUrl =
    website.extraData?.weddingMapUrl?.trim() ||
    `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  const embedMapUrl = `https://maps.google.com/maps?q=${mapQuery}&t=&z=14&ie=UTF8&iwloc=&output=embed`;

  const parsedDate = formatSpecialDate(website.specialDate);
  const displayDate = parsedDate?.formattedDate || website.specialDate;
  const countdown = useWeddingCountdown(website.specialDate);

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

        {/* Top Mandap Editorial Banner — clean, zero overlapping text */}
        <div className="relative h-56 w-full overflow-hidden sm:h-68">
          <motion.img
            src="/images/wedding/wedding-mandap.webp"
            alt="Royal Indian wedding mandap"
            animate={{ scale: [1, 1.035, 1] }}
            transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#240610]/45 via-transparent to-black/15" />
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

        <div className="relative z-10 px-6 pb-10 pt-5 text-center sm:px-12">
          {/* Sacred Temple Jharokha Arch + Vector Gold Kalash & Lotus Emblem (No Image Cutout) */}
          <div className="mx-auto mb-5 flex flex-col items-center">
            <div className="relative flex h-32 w-44 items-center justify-center">
              <svg
                viewBox="0 0 180 130"
                className="h-full w-full drop-shadow-sm"
                fill="none"
                aria-hidden="true"
              >
                {/* Cusped Rajput / Temple Jharokha Arch */}
                <path
                  d="M18 124 V66 C18 46, 36 38, 48 34 C56 20, 74 12, 90 6 C106 12, 124 20, 132 34 C144 38, 162 46, 162 66 V124"
                  stroke="#D4AF37"
                  strokeWidth="2.2"
                  fill={nightMode ? "rgba(212,175,55,0.06)" : "rgba(212,175,55,0.08)"}
                />
                <path
                  d="M26 124 V68 C26 52, 40 44, 52 40 C60 28, 76 20, 90 14 C104 20, 120 28, 128 40 C140 44, 154 52, 154 68 V124"
                  stroke="#D4AF37"
                  strokeOpacity="0.45"
                  strokeWidth="1.2"
                />
                {/* Temple Pillars Base */}
                <line x1="12" y1="124" x2="168" y2="124" stroke="#D4AF37" strokeWidth="2" />
                {/* Sacred Kalash Motif */}
                <path
                  d="M72 86 C72 72, 108 72, 108 86 C108 102, 99 112, 90 112 C81 112, 72 102, 72 86 Z"
                  fill="#D4AF37"
                  fillOpacity="0.22"
                  stroke="#B8860B"
                  strokeWidth="1.8"
                />
                <path
                  d="M81 74 H99 L96 66 H84 Z"
                  fill="#D4AF37"
                  fillOpacity="0.3"
                  stroke="#B8860B"
                  strokeWidth="1.5"
                />
                {/* Coconut & Mango Leaves */}
                <circle cx="90" cy="60" r="6" fill="#9E2A3B" stroke="#D4AF37" strokeWidth="1.3" />
                <path
                  d="M76 66 Q82 54 90 64 Q98 54 104 66"
                  stroke="#8A5A2B"
                  strokeWidth="1.6"
                  fill="none"
                />
                {/* Top Temple Shikhara Finial */}
                <circle cx="90" cy="30" r="3" fill="#D4AF37" />
              </svg>
            </div>

            <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/50 bg-[#4E1818]/5 px-4 py-1 text-[11px] font-bold uppercase tracking-[0.24em] text-[#8A5A2B]">
              <Sparkles className="h-3 w-3 text-[#D4AF37]" />
              Royal Wedding Invitation
            </span>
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

          {/* Cute Royal Storybook Bride & Groom Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.6 }}
            className="mx-auto mt-8 max-w-sm"
          >
            <div className="overflow-hidden rounded-[1.75rem] border-2 border-[#D4AF37]/55 bg-[#FAF3E6] p-2 shadow-xl">
              <div className="overflow-hidden rounded-[1.25rem]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/wedding/wedding-cartoon-couple.webp"
                  alt={`${website.names.sender} and ${website.names.partner} cute wedding illustration`}
                  className="aspect-square w-full object-cover"
                />
              </div>
              <p className="py-2.5 font-script text-lg text-[#7A1830]">
                Save the Date • {website.names.sender} &amp; {website.names.partner} ♡
              </p>
            </div>
          </motion.div>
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

        <div className="mt-7 grid gap-4 sm:grid-cols-2">
          {events.map((ev, idx) => (
            <motion.div
              key={`${ev.title}-${idx}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              whileHover={{ y: -3 }}
              className={`relative overflow-hidden rounded-2xl border p-5 shadow-sm transition-shadow hover:shadow-md ${
                nightMode
                  ? "border-amber-400/25 bg-white/5"
                  : "border-[#E3CFAF] bg-white"
              }`}
            >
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
            </motion.div>
          ))}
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
        className={`rounded-[2rem] border-2 p-6 shadow-xl sm:p-10 ${
          nightMode
            ? "border-amber-500/30 bg-[#240B14]/95 text-amber-50"
            : "border-[#D4AF37]/45 bg-[#FCF8F0] text-[#2A1118]"
        }`}
      >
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
      </motion.section>

      {/* 6. Complete Royal Wedding Invitation Card with Scannable QR & Share */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        className="relative overflow-hidden rounded-[2.25rem] border-2 border-[#D4AF37]/60 bg-[#3B0C16] px-5 py-10 text-[#FAF6F0] shadow-2xl sm:px-10 sm:py-12"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/wedding/wedding-invite.webp"
          alt="Royal wedding invitation flatlay"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2B0710]/85 via-[#3D0D18]/80 to-[#24050C]/95"
        />

        <div className="relative z-10 mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-200">
            Save, Print &amp; Forward on WhatsApp
          </p>
          <h3 className="mt-1.5 font-serif text-2xl font-bold sm:text-3xl">
            Official Royal Wedding QR Card
          </h3>
          <p className="mt-2 text-xs text-rose-100/80 sm:text-sm">
            Includes all ceremony timings, venue details, and a scannable QR
            code so guests can open the full invite, map &amp; RSVP in 1 tap.
          </p>

          {/* Live Preview of the Full Royal Wedding Invitation QR Card */}
          <div className="mx-auto mt-7 max-w-md overflow-hidden rounded-3xl border-4 border-[#D4AF37]/80 bg-[#FCF8F0] p-4 text-center text-[#2A1118] shadow-2xl sm:p-5">
            <div className="relative rounded-2xl border border-[#D4AF37]/50 p-4 sm:p-5">
              {/* Ornamental Gold Corner Stars */}
              <span aria-hidden="true" className="absolute left-2.5 top-2 text-xs text-[#D4AF37]">✦</span>
              <span aria-hidden="true" className="absolute right-2.5 top-2 text-xs text-[#D4AF37]">✦</span>
              <span aria-hidden="true" className="absolute bottom-2 left-2.5 text-xs text-[#D4AF37]">✦</span>
              <span aria-hidden="true" className="absolute bottom-2 right-2.5 text-xs text-[#D4AF37]">✦</span>

              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#8A5A2B]">
                {blessing}
              </p>

              <div className="mx-auto mt-3 h-24 w-24 overflow-hidden rounded-2xl border-2 border-[#D4AF37]/60 shadow-md">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/wedding/wedding-cartoon-couple.webp"
                  alt="Couple illustration"
                  className="h-full w-full object-cover"
                />
              </div>

              <h4 className="mt-3.5 font-serif text-3xl font-bold tracking-tight">
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, #3D101A 0%, #8A1C33 55%, #A67428 100%)",
                  }}
                >
                  {website.names.sender}
                </span>{" "}
                <span className="font-script text-3xl text-[#A82039]">weds</span>{" "}
                <span
                  className="bg-clip-text text-transparent"
                  style={{
                    backgroundImage:
                      "linear-gradient(90deg, #A67428 0%, #8A1C33 50%, #3D101A 100%)",
                  }}
                >
                  {website.names.partner}
                </span>
              </h4>

              {/* Delicate Gold Divider */}
              <div className="mx-auto my-2 flex w-36 items-center justify-center gap-2 text-[#D4AF37]">
                <span className="h-px flex-1 bg-[#D4AF37]/60" />
                <span className="text-[10px]">✦</span>
                <span className="h-px flex-1 bg-[#D4AF37]/60" />
              </div>

              {/* Parents' Lineage */}
              <p className="text-[10px] font-medium leading-relaxed text-[#5C3A21]">
                {groomParents}
                <br />
                {brideParents}
              </p>

              {/* Date, Venue & Address */}
              <div className="mt-3 rounded-xl border border-[#E5D3B3] bg-[#F5EBDC]/60 px-3 py-2">
                <p className="text-xs font-bold text-[#4E1818]">{displayDate}</p>
                <p className="mt-0.5 text-[11px] font-semibold text-[#7A1830]">
                  {venueName}, {cityName}
                </p>
                <p className="mt-0.5 text-[10px] text-[#6E4A35]">
                  {fullAddress}
                </p>
              </div>

              {/* All Ceremonies Summary with Dates & Venues */}
              <div className="mt-3.5 space-y-2 rounded-xl border border-[#E5D3B3] bg-white p-3 text-left text-[11px]">
                {events.slice(0, 4).map((ev, i) => (
                  <div
                    key={i}
                    className="flex items-start justify-between gap-2 border-b border-[#F3E8D6] pb-1.5 last:border-b-0 last:pb-0"
                  >
                    <div>
                      <p className="font-bold text-[#4E1818]">{ev.title}</p>
                      <p className="text-[10px] text-[#6E4A35]">
                        {ev.date} • {ev.venue}
                      </p>
                    </div>
                    <span className="shrink-0 text-right font-semibold text-[#8A5A2B]">
                      {ev.time}
                    </span>
                  </div>
                ))}
              </div>

              {/* Scannable QR Code */}
              <div className="mt-4 flex flex-col items-center">
                <div className="rounded-2xl border-2 border-[#D4AF37]/60 bg-white p-2 shadow-sm">
                  {qrDataUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={qrDataUrl}
                      alt="Wedding invitation QR code"
                      className="h-28 w-28"
                    />
                  ) : (
                    <div className="flex h-28 w-28 items-center justify-center text-[#8A5A2B]">
                      <QrIcon className="h-10 w-10" />
                    </div>
                  )}
                </div>
                <p className="mt-2 text-[10px] font-bold uppercase tracking-widest text-[#8A5A2B]">
                  Scan for Full Invite, Map &amp; RSVP
                </p>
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
                  });
                  setDownloadedCard(true);
                  setTimeout(() => setDownloadedCard(false), 2500);
                } finally {
                  setDownloadingCard(false);
                }
              }}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-amber-200/45 bg-[#FAF6F0] px-6 py-2.5 text-xs font-bold text-[#4E1818] shadow-lg transition-transform hover:scale-[1.03] active:scale-[0.98] disabled:opacity-60 sm:w-auto sm:text-sm"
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
                `✨ *Shubh Vivah Invitation* ✨\n\nWith the blessings of our families, *${website.names.sender} & ${website.names.partner}* warmly invite you to join our wedding celebrations on *${displayDate}* at *${venueName}, ${cityName}*.\n\nOpen our royal digital invite, ceremony schedule, Google Maps directions & RSVP here:\n${shareUrl}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-2.5 text-xs font-bold text-white shadow-lg transition-transform hover:scale-[1.03] sm:w-auto sm:text-sm"
            >
              <Share2 className="h-4 w-4" />
              Share Invite on WhatsApp
            </a>
          </div>
        </div>
      </motion.section>
    </div>
  );
}
