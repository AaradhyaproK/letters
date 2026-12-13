"use client";

import { useEffect, useRef, useState } from "react";
import QRCode from "qrcode";
import { BookOpen, Download, Sparkles, Check } from "lucide-react";
import { downloadKeepsakeBookCard } from "@/lib/download-book-card";

export type CardThemeId = "burgundy" | "cream" | "blush";

interface CardTheme {
  id: CardThemeId;
  label: string;
  swatch: string;
  bg: string;
  bgGradientEnd: string;
  text: string;
  accent: string;
  mutedText: string;
  qrTileBg: string;
  qrFg: string;
  border: string;
  defaultHeadline: string;
}

const CARD_THEMES: Record<CardThemeId, CardTheme> = {
  burgundy: {
    id: "burgundy",
    label: "Burgundy Velvet",
    swatch: "#4E1818",
    bg: "#52181A",
    bgGradientEnd: "#3B1012",
    text: "#F7EFE4",
    accent: "#E3B8A8",
    mutedText: "rgba(247, 239, 228, 0.78)",
    qrTileBg: "#F7EFE4",
    qrFg: "#2E0C0D",
    border: "rgba(247, 239, 228, 0.16)",
    defaultHeadline: "For you, always.",
  },
  cream: {
    id: "cream",
    label: "Cream Wax Seal",
    swatch: "#F3EDE3",
    bg: "#F5EFE6",
    bgGradientEnd: "#EAE0D2",
    text: "#A31E24",
    accent: "#7B151B",
    mutedText: "rgba(74, 24, 28, 0.78)",
    qrTileBg: "#FFFDF9",
    qrFg: "#2B0D10",
    border: "rgba(123, 21, 27, 0.16)",
    defaultHeadline: "Open when you miss me.",
  },
  blush: {
    id: "blush",
    label: "Blush Linen",
    swatch: "#C79B96",
    bg: "#CCA19B",
    bgGradientEnd: "#B98882",
    text: "#4B1416",
    accent: "#3A0E10",
    mutedText: "rgba(75, 20, 22, 0.8)",
    qrTileBg: "#F9F3EB",
    qrFg: "#2E0B0D",
    border: "rgba(75, 20, 22, 0.16)",
    defaultHeadline: "Our little world.",
  },
};

const HEADLINE_PRESETS = [
  "For you, always.",
  "Open when you miss me.",
  "Our little world.",
  "A note only you could write.",
];

interface KeepsakeQrCardProps {
  slug: string;
  fullUrl: string;
  partnerName: string;
  senderName: string;
  message: string;
  photos?: string[];
  bookNote?: string;
  headingTop?: string;
}

function truncateWords(text: string, maxChars: number): string {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return "I made a little corner of the internet just for you.";
  if (cleaned.length <= maxChars) return cleaned;
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

interface QrCardVisualProps {
  theme: CardTheme;
  partnerName: string;
  senderName: string;
  headline: string;
  cardMessage: string;
  fullUrl: string;
  qrDataUrl?: string;
}

function QrCardVisual({
  theme,
  partnerName,
  senderName,
  headline,
  cardMessage,
  fullUrl,
  qrDataUrl: externalQr,
}: QrCardVisualProps) {
  const [localQr, setLocalQr] = useState("");
  const qrSrc = externalQr ?? localQr;

  useEffect(() => {
    if (externalQr !== undefined) return;
    let active = true;
    QRCode.toDataURL(fullUrl, {
      width: 300,
      margin: 1,
      errorCorrectionLevel: "M",
      color: {
        dark: theme.qrFg,
        light: theme.qrTileBg,
      },
    })
      .then((url) => {
        if (active) setLocalQr(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [externalQr, fullUrl, theme.qrFg, theme.qrTileBg]);

  return (
    <div
      className="relative flex aspect-[9/16] w-full max-w-[260px] flex-col items-center justify-between overflow-hidden rounded-2xl px-4 py-5 text-center shadow-2xl transition-colors duration-300"
      style={{
        background: `linear-gradient(155deg, ${theme.bg}, ${theme.bgGradientEnd})`,
        color: theme.text,
        border: `1px solid ${theme.border}`,
      }}
    >
      {/* Subtle paper/leather grain overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20 mix-blend-overlay"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.4) 0.5px, transparent 0.5px)",
          backgroundSize: "4px 4px",
        }}
      />
      <div
        className="pointer-events-none absolute inset-2.5 rounded-xl"
        style={{ border: `1px solid ${theme.border}` }}
      />

      <div className="relative z-10 w-full pt-1">
        <p
          className="font-serif text-xs tracking-wide"
          style={{ color: theme.mutedText }}
        >
          LoveLink
        </p>
        <p
          className="mt-1 truncate text-[9px] font-semibold uppercase tracking-[0.16em]"
          style={{ color: theme.mutedText }}
        >
          For {partnerName} • From {senderName}
        </p>
        <h3 className="mt-1.5 font-serif text-xl font-semibold italic leading-snug">
          {headline || theme.defaultHeadline}
        </h3>
      </div>

      {/* Centerpiece Artwork */}
      <div className="relative z-10 my-1 flex h-20 items-center justify-center">
        {theme.id === "burgundy" && (
          <svg
            viewBox="0 0 220 120"
            className="h-16 w-36 drop-shadow-md"
            fill="none"
          >
            <path
              d="M110 74 C60 44, 65 8, 110 34 C155 8, 160 44, 110 74 Z"
              stroke="#853033"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M110 74 C75 94, 40 94, 8 88 M110 74 C145 94, 180 94, 212 88"
              stroke="#853033"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
        )}
        {theme.id === "cream" && (
          <svg
            viewBox="0 0 180 120"
            className="h-20 w-32 drop-shadow-sm"
            fill="none"
          >
            <rect
              x="14"
              y="14"
              width="152"
              height="92"
              rx="6"
              fill="#F8F3EB"
              stroke="#A31E24"
              strokeWidth="2.2"
            />
            <path
              d="M14 14 L90 66 L166 14 M14 106 L72 56 M166 106 L108 56"
              stroke="#A31E24"
              strokeWidth="2"
            />
            <circle cx="90" cy="64" r="15" fill="#A81D24" />
            <circle
              cx="90"
              cy="64"
              r="11"
              stroke="#7D1218"
              strokeWidth="1.5"
            />
            <path
              d="M90 69 C84 64, 85 59, 90 62 C95 59, 96 64, 90 69 Z"
              fill="#DF5C63"
            />
          </svg>
        )}
        {theme.id === "blush" && (
          <svg
            viewBox="0 0 180 110"
            className="h-16 w-32 drop-shadow-sm"
            fill="none"
          >
            <path
              d="M68 84 C20 50, 28 14, 68 40 C108 14, 116 50, 68 84 Z"
              stroke="#4B1416"
              strokeWidth="5"
              strokeLinecap="round"
            />
            <path
              d="M112 88 C64 54, 72 18, 112 44 C152 18, 160 54, 112 88 Z"
              stroke="#4B1416"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>

      {/* Web Message + QR Code */}
      <div className="relative z-10 flex w-full flex-col items-center pb-0.5">
        {cardMessage.trim() && (
          <p
            className="mb-2.5 line-clamp-2 px-1 font-serif text-[11px] italic leading-snug"
            style={{ color: theme.text }}
          >
            &ldquo;{cardMessage.trim()}&rdquo;
          </p>
        )}

        <div
          className="rounded-xl p-1.5 shadow-md"
          style={{ backgroundColor: theme.qrTileBg }}
        >
          {qrSrc ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={qrSrc}
              alt={`QR code for ${fullUrl}`}
              className="h-[76px] w-[76px]"
            />
          ) : (
            <div className="h-[76px] w-[76px] animate-pulse rounded bg-black/10" />
          )}
        </div>

        <p
          className="mt-1.5 font-serif text-[10px]"
          style={{ color: theme.mutedText }}
        >
          Scan with love
        </p>
        <p className="mt-0.5 text-[10px] font-medium tracking-wide">
          lovelink.in
        </p>
      </div>
    </div>
  );
}

export function QrCardsTrioPreview({
  slug,
  partnerName,
  senderName,
  message,
  nightMode = false,
}: {
  slug: string;
  partnerName: string;
  senderName: string;
  message: string;
  nightMode?: boolean;
}) {
  const origin =
    typeof window !== "undefined"
      ? window.location.origin
      : process.env.NEXT_PUBLIC_APP_URL || "https://lovelink.in";
  const fullUrl = `${origin}/s/${slug}`;
  const shortMsg = truncateWords(message, 80);

  return (
    <section
      className={`rounded-[2rem] border p-6 shadow-2xl sm:p-8 ${
        nightMode
          ? "border-rose-900/60 bg-[#2a1224]/95 text-rose-50"
          : "border-[#E6D7CC] bg-[#FAF6F0] text-[#2A1118]"
      }`}
    >
      <div className="text-center">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider ${
            nightMode
              ? "bg-rose-500/20 text-rose-200"
              : "bg-[#4E1818]/10 text-[#4E1818]"
          }`}
        >
          <Sparkles className="h-3.5 w-3.5" />
          Included Free After Payment
        </span>
        <h3 className="mt-3 font-serif text-2xl font-bold sm:text-3xl">
          All 3 Luxury QR Keepsake Cards
        </h3>
        <p className="mx-auto mt-1.5 max-w-xl text-xs opacity-75 sm:text-sm">
          After completing your order, download any of these 3 themed QR cards
          featuring your names, web message, and scannable link.
        </p>
      </div>

      <div className="mt-7 grid justify-items-center gap-5 sm:grid-cols-3">
        {(Object.values(CARD_THEMES) as CardTheme[]).map((t) => (
          <div key={t.id} className="flex w-full flex-col items-center">
            <QrCardVisual
              theme={t}
              partnerName={partnerName}
              senderName={senderName}
              headline={t.defaultHeadline}
              cardMessage={shortMsg}
              fullUrl={fullUrl}
            />
            <span className="mt-2.5 text-xs font-bold tracking-wide opacity-80">
              {t.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function KeepsakeQrCard({
  slug,
  fullUrl,
  partnerName,
  senderName,
  message,
  photos = [],
  bookNote,
  headingTop,
}: KeepsakeQrCardProps) {
  const [themeId, setThemeId] = useState<CardThemeId>("burgundy");
  const [headline, setHeadline] = useState(CARD_THEMES.burgundy.defaultHeadline);
  const [cardMessage, setCardMessage] = useState(() =>
    truncateWords(message, 95)
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [downloadingBook, setDownloadingBook] = useState(false);
  const [downloadedBook, setDownloadedBook] = useState(false);
  const mountedRef = useRef(true);

  const theme = CARD_THEMES[themeId];

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(fullUrl, {
      width: 340,
      margin: 1,
      errorCorrectionLevel: "M",
      color: {
        dark: theme.qrFg,
        light: theme.qrTileBg,
      },
    })
      .then((url) => {
        if (active && mountedRef.current) setQrDataUrl(url);
      })
      .catch(() => {
        // ignore QR generation errors
      });
    return () => {
      active = false;
    };
  }, [fullUrl, theme.qrFg, theme.qrTileBg]);

  const handleSelectTheme = (nextId: CardThemeId) => {
    const prevDefault = CARD_THEMES[themeId].defaultHeadline;
    setThemeId(nextId);
    if (headline === prevDefault || HEADLINE_PRESETS.includes(headline)) {
      setHeadline(CARD_THEMES[nextId].defaultHeadline);
    }
  };

  const handleDownloadCard = async () => {
    setDownloading(true);
    try {
      if (typeof document !== "undefined" && document.fonts?.ready) {
        await document.fonts.ready;
      }

      const W = 900;
      const H = 1500;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // 1. Base luxury gradient background
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, theme.bg);
      grad.addColorStop(1, theme.bgGradientEnd);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // 2. Subtle stationery / leather grain texture
      ctx.save();
      for (let i = 0; i < 6500; i++) {
        const rx = (Math.sin(i * 12.9898) * 43758.5453) % 1;
        const ry = (Math.sin(i * 78.233) * 43758.5453) % 1;
        const x = Math.abs(rx) * W;
        const y = Math.abs(ry) * H;
        ctx.fillStyle =
          i % 2 === 0 ? "rgba(255,255,255,0.03)" : "rgba(0,0,0,0.035)";
        ctx.fillRect(x, y, 2, 2);
      }
      ctx.restore();

      // 3. Delicate inner editorial frame
      ctx.save();
      ctx.strokeStyle = theme.border;
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, 36, 36, W - 72, H - 72, 28);
      ctx.stroke();
      ctx.restore();

      const serifFont =
        getComputedStyle(document.body).getPropertyValue("--font-serif") ||
        "Georgia";
      const sansFont =
        getComputedStyle(document.body).getPropertyValue("--font-sans") ||
        "system-ui";

      // 4. Brand wordmark at top
      ctx.textAlign = "center";
      ctx.fillStyle = theme.mutedText;
      ctx.font = `600 32px ${serifFont}, Georgia, serif`;
      ctx.fillText("LoveLink", W / 2, 118);

      // 5. Partner / Sender dedication line
      ctx.fillStyle = theme.mutedText;
      ctx.font = `600 22px ${sansFont}, system-ui, sans-serif`;
      const dedication = `FOR ${partnerName.toUpperCase()}  •  FROM ${senderName.toUpperCase()}`;
      ctx.fillText(dedication, W / 2, 174);

      // 6. Editorial Serif Headline
      ctx.fillStyle = theme.text;
      ctx.font = `italic 600 84px ${serifFont}, Georgia, serif`;
      const headlineLines = wrapTextLines(ctx, headline.trim() || theme.defaultHeadline, 720, 3);
      let cursorY = 278;
      for (const line of headlineLines) {
        ctx.fillText(line, W / 2, cursorY);
        cursorY += 96;
      }

      // 7. Centerpiece Illustration (matching theme)
      const emblemCenterY = Math.max(cursorY + 135, 620);
      ctx.save();
      if (themeId === "burgundy") {
        // Embossed Ribbon Heart
        ctx.shadowColor = "rgba(0, 0, 0, 0.45)";
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;
        ctx.strokeStyle = "#7D2C2E";
        ctx.lineWidth = 14;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        // Heart loop
        ctx.beginPath();
        ctx.moveTo(W / 2, emblemCenterY + 55);
        ctx.bezierCurveTo(
          W / 2 - 155,
          emblemCenterY - 25,
          W / 2 - 140,
          emblemCenterY - 170,
          W / 2,
          emblemCenterY - 82
        );
        ctx.bezierCurveTo(
          W / 2 + 140,
          emblemCenterY - 170,
          W / 2 + 155,
          emblemCenterY - 25,
          W / 2,
          emblemCenterY + 55
        );
        ctx.stroke();

        // Flowing ribbon tails
        ctx.beginPath();
        ctx.moveTo(W / 2, emblemCenterY + 55);
        ctx.quadraticCurveTo(
          W / 2 - 170,
          emblemCenterY + 135,
          W / 2 - 390,
          emblemCenterY + 100
        );
        ctx.moveTo(W / 2, emblemCenterY + 55);
        ctx.quadraticCurveTo(
          W / 2 + 170,
          emblemCenterY + 135,
          W / 2 + 390,
          emblemCenterY + 100
        );
        ctx.stroke();
      } else if (themeId === "cream") {
        // Hand-drawn Envelope + Wax Seal
        const ex = W / 2 - 190;
        const ey = emblemCenterY - 125;
        const ew = 380;
        const eh = 240;

        ctx.shadowColor = "rgba(90, 23, 28, 0.14)";
        ctx.shadowBlur = 20;
        ctx.shadowOffsetY = 10;
        ctx.fillStyle = "#F7F1E8";
        drawRoundedRect(ctx, ex, ey, ew, eh, 12);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.shadowOffsetY = 0;
        ctx.strokeStyle = "#A31E24";
        ctx.lineWidth = 4;
        drawRoundedRect(ctx, ex, ey, ew, eh, 12);
        ctx.stroke();

        // Envelope flaps
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(W / 2, ey + 138);
        ctx.lineTo(ex + ew, ey);
        ctx.moveTo(ex, ey + eh);
        ctx.lineTo(W / 2 - 42, ey + 115);
        ctx.moveTo(ex + ew, ey + eh);
        ctx.lineTo(W / 2 + 42, ey + 115);
        ctx.stroke();

        // Red Wax Seal
        ctx.fillStyle = "#A81D24";
        ctx.beginPath();
        ctx.arc(W / 2, ey + 132, 42, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#7D1218";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(W / 2, ey + 132, 32, 0, Math.PI * 2);
        ctx.stroke();

        // Tiny embossed heart inside wax seal
        ctx.fillStyle = "#D44B52";
        ctx.beginPath();
        const hx = W / 2;
        const hy = ey + 138;
        ctx.moveTo(hx, hy + 10);
        ctx.bezierCurveTo(hx - 18, hy - 2, hx - 14, hy - 18, hx, hy - 7);
        ctx.bezierCurveTo(hx + 14, hy - 18, hx + 18, hy - 2, hx, hy + 10);
        ctx.fill();
      } else {
        // Blush Linen: Embossed Interlocking Hearts
        ctx.shadowColor = "rgba(75, 20, 22, 0.25)";
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 5;
        ctx.strokeStyle = "#4B1416";
        ctx.lineWidth = 13;
        ctx.lineCap = "round";

        // Left Heart
        ctx.beginPath();
        ctx.moveTo(W / 2 - 58, emblemCenterY + 62);
        ctx.bezierCurveTo(
          W / 2 - 195,
          emblemCenterY - 25,
          W / 2 - 170,
          emblemCenterY - 145,
          W / 2 - 58,
          emblemCenterY - 62
        );
        ctx.bezierCurveTo(
          W / 2 + 54,
          emblemCenterY - 145,
          W / 2 + 78,
          emblemCenterY - 25,
          W / 2 - 58,
          emblemCenterY + 62
        );
        ctx.stroke();

        // Right Heart
        ctx.beginPath();
        ctx.moveTo(W / 2 + 58, emblemCenterY + 72);
        ctx.bezierCurveTo(
          W / 2 - 78,
          emblemCenterY - 15,
          W / 2 - 54,
          emblemCenterY - 135,
          W / 2 + 58,
          emblemCenterY - 52
        );
        ctx.bezierCurveTo(
          W / 2 + 170,
          emblemCenterY - 135,
          W / 2 + 195,
          emblemCenterY - 15,
          W / 2 + 58,
          emblemCenterY + 72
        );
        ctx.stroke();
      }
      ctx.restore();

      // 8. Web Message Excerpt
      const msgStartY = 855;
      ctx.fillStyle = theme.text;
      ctx.font = `italic 400 32px ${serifFont}, Georgia, serif`;
      const msgLines = wrapTextLines(ctx, `“${cardMessage.trim()}”`, 700, 3);
      msgLines.forEach((line, idx) => {
        ctx.fillText(line, W / 2, msgStartY + idx * 44);
      });

      // 9. Rounded QR Tile + Real Scannable QR Code
      const qrTileSize = 270;
      const qrTileX = (W - qrTileSize) / 2;
      const qrTileY = 1015;

      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.22)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = theme.qrTileBg;
      drawRoundedRect(ctx, qrTileX, qrTileY, qrTileSize, qrTileSize, 26);
      ctx.fill();
      ctx.restore();

      const qrCanvas = document.createElement("canvas");
      await QRCode.toCanvas(qrCanvas, fullUrl, {
        width: 226,
        margin: 1,
        errorCorrectionLevel: "M",
        color: {
          dark: theme.qrFg,
          light: theme.qrTileBg,
        },
      });
      ctx.drawImage(qrCanvas, qrTileX + 22, qrTileY + 22, 226, 226);

      // 10. "Scan with love" + lovelink.in footer
      ctx.fillStyle = theme.mutedText;
      ctx.font = `400 28px ${serifFont}, Georgia, serif`;
      ctx.fillText("Scan with love", W / 2, 1345);

      ctx.fillStyle = theme.text;
      ctx.font = `500 30px ${sansFont}, system-ui, sans-serif`;
      ctx.fillText("lovelink.in", W / 2, 1418);

      // Trigger PNG download
      const link = document.createElement("a");
      link.download = `lovelink-card-${slug}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();

      setDownloaded(true);
      setTimeout(() => {
        if (mountedRef.current) setDownloaded(false);
      }, 2500);
    } finally {
      if (mountedRef.current) setDownloading(false);
    }
  };

  return (
    <div className="mt-8 rounded-3xl border border-[#E6D7CC] bg-[#FAF6F0] p-5 text-left shadow-lg sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#4E1818]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#4E1818]">
            <Sparkles className="h-3.5 w-3.5" />
            Complimentary QR Keepsake Card
          </span>
          <h2 className="mt-2 font-serif text-xl font-bold text-[#2E0E12]">
            Download &amp; Share Your Luxury QR Card
          </h2>
          <p className="text-xs text-[#2E0E12]/70">
            Print it, tuck it into flowers, or share on Instagram/WhatsApp.
          </p>
        </div>

        {/* Theme Switcher Swatches */}
        <div className="flex items-center gap-2">
          {(Object.values(CARD_THEMES) as CardTheme[]).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => handleSelectTheme(t.id)}
              title={t.label}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                themeId === t.id
                  ? "border-[#4E1818] bg-[#4E1818] text-[#FAF6F0] shadow-sm"
                  : "border-[#DFCFC3] bg-white text-[#2E0E12] hover:border-[#4E1818]/50"
              }`}
            >
              <span
                className="h-3 w-3 rounded-full border border-black/15"
                style={{ backgroundColor: t.swatch }}
              />
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid items-center gap-6 md:grid-cols-12">
        {/* Live Luxury Card Preview */}
        <div className="flex justify-center md:col-span-5">
          <QrCardVisual
            theme={theme}
            partnerName={partnerName}
            senderName={senderName}
            headline={headline}
            cardMessage={cardMessage}
            fullUrl={fullUrl}
            qrDataUrl={qrDataUrl}
          />
        </div>

        {/* Card Customization + Download Controls */}
        <div className="space-y-4 md:col-span-7">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#4E1818]">
              Card Headline
            </label>
            <input
              type="text"
              maxLength={48}
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder="For you, always."
              className="mt-1.5 w-full rounded-xl border border-[#DFCFC3] bg-white px-3.5 py-2.5 text-sm text-[#2E0E12] focus:border-[#4E1818] focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {HEADLINE_PRESETS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setHeadline(preset)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    headline === preset
                      ? "bg-[#4E1818] text-white"
                      : "bg-white text-[#4E1818]/80 hover:bg-[#4E1818]/10"
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#4E1818]">
              Web Message on Card
            </label>
            <textarea
              rows={2}
              maxLength={110}
              value={cardMessage}
              onChange={(e) => setCardMessage(e.target.value)}
              placeholder="A little message printed right above the QR code..."
              className="mt-1.5 w-full rounded-xl border border-[#DFCFC3] bg-white px-3.5 py-2 text-sm text-[#2E0E12] focus:border-[#4E1818] focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleDownloadCard}
            disabled={downloading}
            className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#4E1818] px-6 py-3 text-sm font-bold text-[#FAF6F0] shadow-lg shadow-[#4E1818]/20 transition-transform hover:scale-[1.01] hover:bg-[#3B1012] active:scale-[0.99] disabled:opacity-60"
          >
            {downloaded ? (
              <>
                <Check className="h-4 w-4 text-emerald-300" />
                Keepsake Card Downloaded!
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                {downloading
                  ? "Generating High-Res Card..."
                  : "Download Keepsake QR Card (PNG)"}
              </>
            )}
          </button>

          {photos.length > 0 && (
            <button
              type="button"
              disabled={downloadingBook}
              onClick={async () => {
                setDownloadingBook(true);
                try {
                  await downloadKeepsakeBookCard({
                    slug,
                    partnerName,
                    senderName,
                    note: bookNote?.trim() || cardMessage,
                    photos,
                    headingTop,
                  });
                  if (mountedRef.current) {
                    setDownloadedBook(true);
                    setTimeout(() => {
                      if (mountedRef.current) setDownloadedBook(false);
                    }, 2500);
                  }
                } finally {
                  if (mountedRef.current) setDownloadingBook(false);
                }
              }}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-[#4E1818]/30 bg-white px-6 py-2.5 text-sm font-bold text-[#4E1818] shadow-sm transition-colors hover:bg-[#F5EFE6] disabled:opacity-60"
            >
              {downloadedBook ? (
                <>
                  <Check className="h-4 w-4 text-emerald-700" />
                  Open-Book Photo Card Downloaded!
                </>
              ) : (
                <>
                  <BookOpen className="h-4 w-4" />
                  {downloadingBook
                    ? "Generating Open-Book Card..."
                    : "Download Open-Book Photo Card (PNG)"}
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
