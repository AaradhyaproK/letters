"use client";

import Link from "next/link";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Lock, Sparkles } from "lucide-react";
import { Cinzel, Great_Vibes } from "next/font/google";

const gatewayCinzel = Cinzel({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  display: "swap",
});

const gatewayVibes = Great_Vibes({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});
import { formatSpecialDate } from "@/lib/date";
import { FloatingHearts } from "@/components/FloatingHearts";
import { StoryFooter, StoryHero } from "@/components/surprise/StoryChrome";
import { ProposalTemplate } from "@/components/surprise/templates/ProposalTemplate";
import { BirthdayTemplate } from "@/components/surprise/templates/BirthdayTemplate";
import { TimelineTemplate } from "@/components/surprise/templates/TimelineTemplate";
import { ReasonsTemplate } from "@/components/surprise/templates/ReasonsTemplate";
import { GalleryTemplate } from "@/components/surprise/templates/GalleryTemplate";
import { WeddingTemplate } from "@/components/surprise/templates/WeddingTemplate";
import {
  RoyalGatewayTemplate,
  type GatewayEditSection,
} from "@/components/surprise/templates/RoyalGatewayTemplate";
import { CoupleQuizTemplate } from "@/components/surprise/templates/CoupleQuizTemplate";
import { ScratchCouponsTemplate } from "@/components/surprise/templates/ScratchCouponsTemplate";
import { SpinWheelTemplate } from "@/components/surprise/templates/SpinWheelTemplate";
import { WhosMoreLikelyTemplate } from "@/components/surprise/templates/WhosMoreLikelyTemplate";
import { CoupleWrappedTemplate } from "@/components/surprise/templates/CoupleWrappedTemplate";
import { VoiceNoteCard } from "@/components/surprise/VoiceNoteCard";
import { QrCardsTrioPreview } from "@/components/create/KeepsakeQrCard";
import { TEMPLATES } from "@/lib/constants";
import { WebsiteData } from "@/types/website";

const KedarnathTemplate = dynamic(() =>
  import("./templates/KedarnathTemplate").then(mod => mod.KedarnathTemplate)
);

interface SurpriseRendererProps {
  slug: string;
  initialWebsite: WebsiteData | null;
  previewMode?: boolean;
  initialOpened?: boolean;
  onEditSection?: (section: GatewayEditSection) => void;
}

export function SurpriseRenderer({
  slug,
  initialWebsite,
  previewMode = false,
  initialOpened = false,
  onEditSection,
}: SurpriseRendererProps) {
  const [website, setWebsite] = useState<WebsiteData | null>(initialWebsite);
  const [checkedLocal, setCheckedLocal] = useState(Boolean(initialWebsite));
  const [isUnfolded, setIsUnfolded] = useState(false);
  const [isOpened, setIsOpened] = useState(initialOpened);
  const [doorSwing, setDoorSwing] = useState(false);
  const [unlocked, setUnlocked] = useState(!initialWebsite?.password);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const nightMode = false;

  useEffect(() => {
    if (previewMode && initialWebsite) {
      setWebsite(initialWebsite);
    }
  }, [previewMode, initialWebsite]);

  // LocalStorage fallback for local preview without Firebase Admin keys
  useEffect(() => {
    if (initialWebsite) return;
    try {
      const raw = localStorage.getItem(`lovelink_site_${slug}`);
      if (raw) {
        const parsed = JSON.parse(raw) as WebsiteData;
        setWebsite(parsed);
        setUnlocked(!parsed.password);
      }
    } catch {
      // ignore
    } finally {
      setCheckedLocal(true);
    }
  }, [initialWebsite, slug]);

  // Sync initialWebsite updates (useful in live wizard preview)
  useEffect(() => {
    if (!initialWebsite) return;
    setWebsite(initialWebsite);
    setUnlocked(!initialWebsite.password);
    setCheckedLocal(true);
  }, [initialWebsite]);

  // Increment view counter once when opened
  useEffect(() => {
    if (!website || previewMode) return;
    fetch(`/api/websites/${encodeURIComponent(slug)}/view`, {
      method: "POST",
    }).catch(() => { });
  }, [previewMode, slug, website]);

  const handleOpenEnvelope = async () => {
    setIsOpened(true);
    try {
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 120,
        spread: 85,
        origin: { y: 0.6 },
        colors: ["#f43f5e", "#ec4899", "#a855f7", "#fde047"],
      });
    } catch {
      // ignore
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!website?.password) {
      setUnlocked(true);
      return;
    }

    if (website.password !== "__LOCKED__") {
      // LocalStorage-only fallback check
      if (passwordInput.trim() === website.password) {
        setUnlocked(true);
        setPasswordError(false);
      } else {
        setPasswordError(true);
      }
      return;
    }

    try {
      const res = await fetch(
        `/api/websites/${encodeURIComponent(slug)}/unlock`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: passwordInput.trim() }),
        }
      );
      if (res.ok) {
        setUnlocked(true);
        setPasswordError(false);
      } else {
        setPasswordError(true);
      }
    } catch {
      setPasswordError(true);
    }
  };

  if (!checkedLocal) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#fff1f4]">
        <Heart className="h-10 w-10 animate-pulse fill-rose-500 text-rose-500" />
      </div>
    );
  }

  if (!website) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fff1f4] px-4 text-center">
        <Heart className="h-12 w-12 text-rose-400" />
        <h1 className="mt-4 font-serif text-3xl font-bold text-rose-950">
          Surprise Not Found
        </h1>
        <p className="mt-2 max-w-md text-sm text-rose-950/70">
          This LoveLink doesn&apos;t exist or may have been removed.
        </p>
        <Link
          href="/create"
          className="mt-6 rounded-full bg-gradient-romantic px-6 py-3 text-sm font-bold text-white shadow-lg"
        >
          Create Your Own LoveLink
        </Link>
      </div>
    );
  }

  // Password Gate
  if (!unlocked) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#2A0710] px-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/editorial/romantic-letter-backdrop.webp"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-85"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[#1E050B]/40 backdrop-blur-[2px]"
        />
        <motion.form
          onSubmit={handlePasswordSubmit}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 w-full max-w-sm rounded-2xl border border-[#E5D7C6] bg-[#FAF6F0]/95 p-7 text-center shadow-[0_28px_70px_rgba(0,0,0,0.55)] backdrop-blur-md"
        >
          <div className="mx-auto flex h-13 w-13 items-center justify-center rounded-full bg-[#421132] text-[#FAF6F0] shadow-md">
            <Lock className="h-5 w-5" />
          </div>
          <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#421132]/70">
            Private Note
          </p>
          <h1 className="mt-1.5 font-serif text-2xl font-bold text-[#421132]">
            For {website.names.partner}
          </h1>
          <p className="mt-1.5 text-xs text-[#421132]/75">
            Enter the secret password from {website.names.sender} to open.
          </p>

          <div className="mt-5 text-left">
            <label htmlFor="unlock-pass" className="sr-only">
              Secret Password
            </label>
            <input
              id="unlock-pass"
              type="password"
              required
              autoFocus
              value={passwordInput}
              onChange={(e) => {
                setPasswordInput(e.target.value);
                setPasswordError(false);
              }}
              placeholder="Enter secret password"
              aria-invalid={passwordError}
              className="min-h-[48px] w-full rounded-xl border border-[#DFCFC3] bg-white px-4 text-center text-[#421132] outline-none focus:border-[#421132]"
            />
            {passwordError && (
              <p className="mt-1.5 text-center text-xs font-semibold text-red-600">
                Incorrect password. Try again!
              </p>
            )}
          </div>

          <button
            type="submit"
            className="mt-4 min-h-[48px] w-full rounded-full bg-[#421132] px-6 py-3 text-sm font-semibold text-[#FAF6F0] shadow-lg transition-colors hover:bg-[#5B1746]"
          >
            Unlock Your Note
          </button>
        </motion.form>
      </div>
    );
  }

  if (website.template === "quiz") {
    return (
      <CoupleQuizTemplate
        website={website}
        previewMode={previewMode}
        isDemo={slug.startsWith("demo-")}
      />
    );
  }
  if (website.template === "scratch") {
    return (
      <ScratchCouponsTemplate
        website={website}
        previewMode={previewMode}
        isDemo={slug.startsWith("demo-")}
      />
    );
  }
  if (website.template === "wheel") {
    return (
      <SpinWheelTemplate
        website={website}
        previewMode={previewMode}
        isDemo={slug.startsWith("demo-")}
      />
    );
  }
  if (website.template === "likely") {
    return (
      <WhosMoreLikelyTemplate
        website={website}
        previewMode={previewMode}
        isDemo={slug.startsWith("demo-")}
      />
    );
  }
  if (website.template === "wrapped") {
    return (
      <CoupleWrappedTemplate
        website={website}
        previewMode={previewMode}
        isDemo={slug.startsWith("demo-")}
      />
    );
  }

  if (website.template === "birthday") {
    return (
      <BirthdayTemplate
        website={website}
        isDemo={slug.startsWith("demo-") && !previewMode}
        previewMode={previewMode}
        initialOpened={initialOpened}
        slug={slug}
        onEditSection={onEditSection}
      />
    );
  }

  if (website.template === "timeline") {
    return (
      <TimelineTemplate
        website={website}
        isDemo={slug.startsWith("demo-") && !previewMode}
        previewMode={previewMode}
        initialOpened={initialOpened}
        slug={slug}
        onEditSection={onEditSection}
      />
    );
  }

  if (website.template === "proposal") {
    return (
      <ProposalTemplate
        website={website}
        isDemo={slug.startsWith("demo-") && !previewMode}
        previewMode={previewMode}
        initialOpened={initialOpened}
        slug={slug}
        onEditSection={onEditSection}
      />
    );
  }

  if (website.template === "kedarnath" || website.template === "ram-mandir") {
    return (
      <KedarnathTemplate
        website={website}
        isDemo={(slug === "demo-kedarnath" || slug === "demo-ram-mandir") && !previewMode}
        previewMode={previewMode}
        initialOpened={initialOpened}
        onEditSection={onEditSection}
      />
    );
  }

  if (website.template === "royal-gateway") {
    const gatewayOccasion = (
      website.specialDate?.split("|")[1] || "Shubh Vivah"
    ).trim();
    const gatewayCity = website.extraData?.weddingCity || "Udaipur, Rajasthan";
    const gatewayDate = formatSpecialDate(website.specialDate);

    return (
      <div className="relative min-h-screen bg-[#FAF6EF]">
        {/* Live Palace Sunset Page Rendered Directly Behind the 3D Doors (Zero Yellow Screen!) */}
        <motion.div
          animate={{
            scale: doorSwing || isOpened ? 1 : 1.06,
          }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          className={!isOpened ? "h-screen overflow-hidden" : undefined}
        >
          <RoyalGatewayTemplate
            website={website}
            previewMode={previewMode}
            isDemo={slug.startsWith("demo-")}
            onEditSection={onEditSection}
            onReplayDoors={() => {
              window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
              setDoorSwing(false);
              setIsOpened(false);
            }}
          />
        </motion.div>

        {/* Transparent 3D Swinging Palace Doors Overlay */}
        <AnimatePresence>
          {!isOpened && (
            <motion.div
              key="royal-gateway-doors"
              initial={{ opacity: 1 }}
              animate={{
                scale: doorSwing ? 1.12 : 1,
                opacity: doorSwing ? 0 : 1,
              }}
              exit={{ opacity: 0 }}
              transition={{
                scale: { duration: 1.05, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.45, delay: doorSwing ? 0.55 : 0 },
              }}
              className="fixed inset-0 z-40 flex h-screen w-full items-center justify-center overflow-hidden bg-transparent"
              style={{ perspective: "1600px" }}
            >
              {/* Left Door Leaf */}
              <motion.div
                animate={{
                  rotateY: doorSwing ? -112 : 0,
                  opacity: doorSwing ? 0.15 : 1,
                }}
                transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "left center", transformStyle: "preserve-3d" }}
                className="relative h-screen w-1/2 overflow-hidden"
              >
                <div
                  className="h-full w-[200%] bg-cover bg-[position:center_22%] sm:hidden"
                  style={{
                    backgroundImage:
                      "url('/images/gateway/gateway-peacock-arch.webp')",
                  }}
                />
                <div
                  className="hidden h-full w-[200%] bg-cover bg-center sm:block"
                  style={{
                    backgroundImage:
                      "url('/images/gateway/gateway-peacock-arch-desktop.webp')",
                  }}
                />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-1.5 bg-gradient-to-l from-black/25 to-transparent" />
              </motion.div>

              {/* Right Door Leaf */}
              <motion.div
                animate={{
                  rotateY: doorSwing ? 112 : 0,
                  opacity: doorSwing ? 0.15 : 1,
                }}
                transition={{ duration: 1.0, ease: [0.22, 1, 0.36, 1] }}
                style={{ transformOrigin: "right center", transformStyle: "preserve-3d" }}
                className="relative h-screen w-1/2 overflow-hidden"
              >
                <div
                  className="h-full w-[200%] -translate-x-1/2 bg-cover bg-[position:center_22%] sm:hidden"
                  style={{
                    backgroundImage:
                      "url('/images/gateway/gateway-peacock-arch.webp')",
                  }}
                />
                <div
                  className="hidden h-full w-[200%] -translate-x-1/2 bg-cover bg-center sm:block"
                  style={{
                    backgroundImage:
                      "url('/images/gateway/gateway-peacock-arch-desktop.webp')",
                  }}
                />
                <div className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-gradient-to-r from-black/25 to-transparent" />
              </motion.div>

              {/* Top Warm Ivory & Antique Gold Brand Pill */}
              <div className="pointer-events-none absolute inset-x-0 top-5 z-20 flex justify-center">
                <span
                  className={`inline-flex items-center gap-2 rounded-full border border-[#C9963B]/85 bg-gradient-to-r from-[#FFFDF7]/95 via-[#FAF0DE]/95 to-[#FFFDF7]/95 px-5 py-1.5 text-[11px] font-bold uppercase tracking-[0.24em] text-[#7E281B] shadow-[0_8px_24px_rgba(78,26,20,0.2)] backdrop-blur-md ${gatewayCinzel.className}`}
                >
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#C9963B]" />
                  {gatewayOccasion} • LoveLink
                  <span className="h-1.5 w-1.5 rotate-45 bg-[#C9963B]" />
                </span>
              </div>

              {/* Boxless Sequenced Calligraphy Couple Names Floating Directly Over Palace Doors */}
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4 pt-14 sm:pt-28">
                <motion.div
                  animate={{
                    opacity: doorSwing ? 0 : 1,
                    scale: doorSwing ? 0.88 : 1,
                  }}
                  transition={{ duration: 0.4 }}
                  className="pointer-events-auto relative flex w-full max-w-md flex-col items-center px-6 py-8 text-center"
                  style={{
                    background:
                      "radial-gradient(ellipse at center, rgba(20,10,6,0.52) 0%, rgba(20,10,6,0.18) 55%, transparent 80%)",
                  }}
                >
                  <motion.p
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25, duration: 0.6 }}
                    className={`text-xl tracking-wide text-[#F7DDA1] drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] sm:text-2xl ${gatewayVibes.className}`}
                  >
                    Welcome to the wedding of
                  </motion.p>

                  <h1
                    aria-label={`${website.names.sender} and ${website.names.partner}`}
                    className={`mt-1.5 flex flex-col items-center ${gatewayVibes.className}`}
                  >
                    <span className="text-5xl font-normal leading-tight text-[#FFFDF8] drop-shadow-[0_3px_18px_rgba(0,0,0,0.95)] sm:text-6xl">
                      {Array.from(website.names.sender).map((ch, idx) => (
                        <motion.span
                          key={`gs-${idx}`}
                          initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          transition={{
                            delay: 0.45 + idx * 0.06,
                            duration: 0.38,
                          }}
                          className="inline-block whitespace-pre"
                        >
                          {ch}
                        </motion.span>
                      ))}
                    </span>

                    <motion.span
                      initial={{ opacity: 0, scale: 0.5 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.9, duration: 0.4 }}
                      className="-my-1 text-3xl text-[#F2CA7E] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]"
                    >
                      &amp;
                    </motion.span>

                    <span className="text-5xl font-normal leading-tight text-[#FFFDF8] drop-shadow-[0_3px_18px_rgba(0,0,0,0.95)] sm:text-6xl">
                      {Array.from(website.names.partner).map((ch, idx) => (
                        <motion.span
                          key={`gp-${idx}`}
                          initial={{ opacity: 0, y: 10, filter: "blur(5px)" }}
                          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                          transition={{
                            delay: 1.05 + idx * 0.06,
                            duration: 0.38,
                          }}
                          className="inline-block whitespace-pre"
                        >
                          {ch}
                        </motion.span>
                      ))}
                    </span>
                  </h1>

                  {/* Animated Gold Flourish Underline */}
                  <svg
                    viewBox="0 0 180 18"
                    aria-hidden="true"
                    className="mt-1.5 h-4 w-44 text-[#F2CA7E] drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]"
                    fill="none"
                  >
                    <motion.path
                      d="M8 9 C42 2, 72 16, 90 9 C108 2, 138 16, 172 9"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      initial={{ pathLength: 0, opacity: 0 }}
                      animate={{ pathLength: 1, opacity: 1 }}
                      transition={{ delay: 1.45, duration: 0.9, ease: "easeInOut" }}
                    />
                  </svg>

                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.7, duration: 0.6 }}
                    className="mt-2 space-y-0.5 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
                  >
                    <p className={`text-xs font-bold uppercase tracking-[0.22em] text-[#F7DDA1] ${gatewayCinzel.className}`}>
                      {gatewayDate?.formattedDate || website.specialDate.split("|")[0]}
                    </p>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/90">
                      {gatewayCity}
                    </p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: 1.95, duration: 0.5 }}
                    className="relative mt-6 inline-flex items-center justify-center"
                  >
                    {/* Pulsing Antique Gold Outer Halo */}
                    <motion.span
                      aria-hidden="true"
                      animate={{ scale: [1, 1.12, 1], opacity: [0.6, 0.12, 0.6] }}
                      transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
                      className="pointer-events-none absolute -inset-1.5 rounded-full border border-[#E5BE67]/75 bg-[#E5BE67]/20 blur-[2px]"
                    />

                    <button
                      type="button"
                      onClick={() => {
                        if (doorSwing) return;
                        setDoorSwing(true);
                        setTimeout(() => setIsOpened(true), 950);
                      }}
                      className={`group relative inline-flex min-h-[50px] items-center gap-2.5 overflow-hidden rounded-full border-2 border-[#E5BE67] bg-gradient-to-r from-[#6E1F14] via-[#8F2C1E] to-[#6E1F14] px-8 py-3 text-xs font-bold uppercase tracking-[0.22em] text-[#F7DDA1] shadow-[0_14px_38px_rgba(0,0,0,0.65)] transition-transform duration-300 hover:scale-105 ${gatewayCinzel.className}`}
                    >
                      {/* Inner Dashed Gold Crest Border */}
                      <span className="pointer-events-none absolute inset-1 rounded-full border border-dashed border-[#F7DDA1]/45" />

                      {/* Animated Shimmer Sweep */}
                      <motion.span
                        aria-hidden="true"
                        animate={{ x: ["-130%", "230%"] }}
                        transition={{ repeat: Infinity, repeatDelay: 2.2, duration: 1.4, ease: "easeInOut" }}
                        className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-[#F7DDA1]/30 to-transparent"
                      />

                      <Sparkles className="relative z-10 h-4 w-4 text-[#F2CA7E]" />
                      <span className="relative z-10">Tap to Open</span>
                    </button>
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {!previewMode && slug.startsWith("demo-") && (
          <div className="pointer-events-none fixed bottom-5 right-5 z-50">
            <Link
              href="/create/royal-gateway"
              className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#1A2E5A] px-5 py-2.5 text-xs font-bold text-[#FAF6F0] shadow-xl ring-1 ring-[#E5BE67]/50 transition-transform hover:scale-[1.03]"
            >
              Use This Template →
            </Link>
          </div>
        )}
      </div>
    );
  }

  const templateMeta = TEMPLATES.find((t) => t.id === website.template);
  const isWedding = website.template === "wedding";
  const weddingOccasion = (
    website.specialDate?.split("|")[1] || "Royal Wedding"
  ).trim();
  const noteBadgeLabel =
    website.template === "wedding"
      ? `${weddingOccasion.toUpperCase()} INVITATION`
      : website.template === "reasons"
        ? "REASONS I LOVE YOU"
        : "A NOTE FOR YOU";

  return (
    <div
      className={`relative min-h-screen overflow-x-hidden transition-colors duration-300 ${nightMode ? "bg-[#1b0c18]" : "bg-[#FAF6F0]"
        }`}
    >
      {isOpened && <FloatingHearts count={16} />}

      <AnimatePresence mode="wait">
        {!isOpened && isWedding ? (
          /* Viral Full-Screen Royal Jharokha Diya Illumination & Calligraphy Name Reveal Intro */
          <motion.div
            key="wedding-jharokha-intro"
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.5 }}
            className="relative z-10 flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-[#0E0A16] text-center"
          >
            {/* Full-screen edge-to-edge Palace Jharokha Arch */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/wedding/jharokha-diya-hero.webp"
              alt="Royal Jharokha arch with glowing diya"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
            />

            {/* Animated Diya Illumination Bloom */}
            <motion.div
              aria-hidden="true"
              initial={{ opacity: 0.85 }}
              animate={{ opacity: [0.85, 0.15, 0.25, 0.12] }}
              transition={{ duration: 2.2, ease: "easeOut" }}
              className="pointer-events-none absolute inset-0 bg-[#08050F]"
            />
            <motion.div
              aria-hidden="true"
              animate={{ opacity: [0.35, 0.65, 0.35] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_82%,rgba(255,190,85,0.34),transparent_58%)]"
            />

            {/* Minimal Editorial Top Bar */}
            <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between border-b border-white/10 bg-black/25 px-5 py-3 text-[#FAF6F0] backdrop-blur-sm sm:px-8">
              <span className="font-serif text-lg font-bold tracking-tight">
                LoveLink
              </span>
              <Sparkles className="h-4 w-4 text-[#F2CA7E]" />
            </div>

            {/* Animated Couple Names & Flourish Centered Inside Full-Screen Arch */}
            <div className="relative z-10 mx-auto flex w-full max-w-md flex-col items-center px-6 pb-20 pt-14 text-center text-[#FAF6F0]">
                <motion.p
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.45, duration: 0.7 }}
                  className="font-serif text-xs italic tracking-wide text-[#F6E3B4]/90 sm:text-sm"
                >
                  Welcome to the wedding of
                </motion.p>

                {/* Letter-by-letter calligraphy reveal for Sender */}
                <h1
                  aria-label={`${website.names.sender} and ${website.names.partner}`}
                  className="mt-2.5 flex flex-col items-center"
                >
                  <span className="font-script text-4xl font-bold leading-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)] sm:text-5xl">
                    {Array.from(website.names.sender).map((ch, idx) => (
                      <motion.span
                        key={`s-${idx}`}
                        initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{
                          delay: 0.75 + idx * 0.06,
                          duration: 0.35,
                        }}
                        className="inline-block whitespace-pre"
                      >
                        {ch}
                      </motion.span>
                    ))}
                  </span>

                  <motion.span
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.2, duration: 0.4 }}
                    className="my-0.5 font-script text-2xl text-[#F2CA7E]"
                  >
                    &amp;
                  </motion.span>

                  <span className="font-script text-4xl font-bold leading-tight text-white drop-shadow-[0_2px_14px_rgba(0,0,0,0.85)] sm:text-5xl">
                    {Array.from(website.names.partner).map((ch, idx) => (
                      <motion.span
                        key={`p-${idx}`}
                        initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
                        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                        transition={{
                          delay: 1.35 + idx * 0.06,
                          duration: 0.35,
                        }}
                        className="inline-block whitespace-pre"
                      >
                        {ch}
                      </motion.span>
                    ))}
                  </span>
                </h1>

                {/* Animated Gold Flourish Underline */}
                <svg
                  viewBox="0 0 180 18"
                  aria-hidden="true"
                  className="mt-2 h-4 w-40 text-[#F2CA7E]"
                  fill="none"
                >
                  <motion.path
                    d="M8 9 C42 2, 72 16, 90 9 C108 2, 138 16, 172 9"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: 1, opacity: 1 }}
                    transition={{ delay: 1.75, duration: 0.9, ease: "easeInOut" }}
                  />
                </svg>

                {/* Date & City */}
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 2.0, duration: 0.6 }}
                  className="mt-2 space-y-0.5"
                >
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F6E3B4]">
                    {formatSpecialDate(website.specialDate)?.formattedDate ||
                      website.specialDate}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/80">
                    {website.extraData?.weddingCity || "Udaipur, Rajasthan"}
                  </p>
                </motion.div>

                {/* Enter Celebration CTA */}
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 2.25, duration: 0.5 }}
                  onClick={handleOpenEnvelope}
                  className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#FFF2CC]/80 bg-gradient-to-r from-[#FCE9B8] via-[#F2CA7E] to-[#E4AF55] px-6 py-2.5 text-xs font-extrabold text-[#3A0E17] shadow-[0_10px_28px_rgba(242,202,126,0.35)] transition-transform hover:scale-[1.03]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Enter Celebration
                </motion.button>
              </div>
          </motion.div>
        ) : !isOpened ? (
          /* Luxury Velvet & Wax-Sealed Folded Letter Intro Screen */
          <motion.div
            key="envelope"
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.45 }}
            className="relative z-10 flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#26050B] px-4 py-16 text-center"
          >
            {/* Deep Burgundy Velvet, Roses & Candlelight Backdrop */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={
                isWedding
                  ? "/images/wedding/wedding-mandap.webp"
                  : "/images/editorial/romantic-letter-backdrop.webp"
              }
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1B0308]/45 via-transparent to-[#1B0308]/55"
            />

            {/* Minimal Editorial Top Bar */}
            <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between border-b border-white/10 bg-black/20 px-5 py-3 text-[#FAF6F0] backdrop-blur-sm sm:px-8">
              <span className="font-serif text-lg font-bold tracking-tight">
                LoveLink
              </span>
              <Heart className="h-4 w-4 text-rose-200/85" />
            </div>

            {/* Centered Tactile Wax-Sealed Folded Letter */}
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55 }}
              className="relative z-10 mt-6 w-full max-w-[390px]"
            >
              <motion.div
                layout
                transition={{ type: "spring", stiffness: 220, damping: 24 }}
                onClick={() => {
                  if (!isUnfolded) setIsUnfolded(true);
                }}
                className={`relative overflow-hidden rounded-2xl px-7 py-9 text-center text-[#3D101A] shadow-[0_32px_80px_rgba(0,0,0,0.6)] sm:px-10 sm:py-11 ${
                  isWedding
                    ? "border-2 border-[#D4AF37]/75 bg-[#FCF8F0]"
                    : "border border-[#E5D7C6] bg-[#F8F2E7]"
                } ${!isUnfolded
                  ? "cursor-pointer transition-transform hover:scale-[1.015]"
                  : ""
                  }`}
              >
                {/* Delicate Inner Stationery Frame */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-3 rounded-xl border ${
                    isWedding ? "border-[#D4AF37]/45" : "border-[#C9B39B]/45"
                  }`}
                />

                <div className="relative z-10">
                  <p
                    className={`text-[10px] font-semibold uppercase tracking-[0.26em] ${
                      isWedding ? "text-[#8A5A2B]" : "text-[#7A1830]/75"
                    }`}
                  >
                    {noteBadgeLabel}
                  </p>

                  {isWedding ? (
                    <div className="mt-3.5 flex flex-col items-center">
                      <h1 className="flex flex-wrap items-baseline justify-center gap-x-2 font-serif text-3xl font-bold leading-[1.12] tracking-tight text-[#3D101A] sm:text-4xl">
                        <motion.span
                          initial={{ clipPath: "inset(0 100% 0 0)" }}
                          animate={{ clipPath: "inset(0 0% 0 0)" }}
                          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                          className="inline-block"
                        >
                          {website.names.sender}
                        </motion.span>
                        <motion.span
                          initial={{ scale: 0.7, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.5, delay: 0.75 }}
                          className="font-script text-3xl text-[#9E2A3B]"
                        >
                          weds
                        </motion.span>
                        <motion.span
                          initial={{ clipPath: "inset(0 100% 0 0)" }}
                          animate={{ clipPath: "inset(0 0% 0 0)" }}
                          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.95 }}
                          className="inline-block"
                        >
                          {website.names.partner}
                        </motion.span>
                      </h1>
                      <svg
                        viewBox="0 0 180 14"
                        className="mt-1.5 h-3 w-36"
                        fill="none"
                        aria-hidden="true"
                      >
                        <motion.path
                          d="M6 8 C48 2, 72 13, 90 7 C108 2, 132 13, 174 7"
                          stroke="#D4AF37"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 1.0, delay: 1.2 }}
                        />
                      </svg>
                    </div>
                  ) : (
                    <h1 className="mt-3.5 font-serif text-4xl font-bold leading-[1.08] tracking-tight text-[#3D101A] sm:text-5xl">
                      Hey {website.names.partner},
                    </h1>
                  )}

                  {!isUnfolded ? (
                    <motion.div
                      key="folded"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-6 flex flex-col items-center"
                    >
                      {/* Horizontal Fold Crease + Embossed Crimson Wax Seal */}
                      <div className="relative flex w-full items-center justify-center py-2">
                        <span className="h-px w-full bg-[#D5C3AE]" />
                        <motion.div
                          animate={{ scale: [1, 1.06, 1] }}
                          transition={{
                            duration: 2.6,
                            repeat: Infinity,
                            ease: "easeInOut",
                          }}
                          className="absolute flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-[#A81D24] via-[#8B141B] to-[#630B10] shadow-[0_8px_22px_rgba(120,16,24,0.45)] ring-4 ring-[#F8F2E7]"
                        >
                          <Heart className="h-5 w-5 fill-[#DF5C63] text-[#F5B8BC]" />
                        </motion.div>
                      </div>

                      <p className="mt-6 font-serif text-xs italic text-[#3D101A]/70">
                        {isWedding
                          ? "With divine blessings & family warmth"
                          : `Sealed with love by ${website.names.sender}`}
                      </p>

                      <button
                        type="button"
                        onClick={() => setIsUnfolded(true)}
                        className="mt-4 inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#4E1818] px-8 py-2.5 text-sm font-semibold text-[#FAF6F0] shadow-lg transition-transform hover:scale-[1.03] hover:bg-[#6E162B] active:scale-[0.98]"
                      >
                        {isWedding ? "Unfold Royal Invite" : "Unfold Letter"}
                      </button>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="unfolded"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4 }}
                      className="mt-5 flex flex-col items-center"
                    >
                      <div className="flex w-28 items-center justify-center gap-2 text-[#9E1E2B]/55">
                        <span className="h-px flex-1 bg-[#C9B39B]" />
                        <Heart className="h-3 w-3 fill-[#9E1E2B]/40 text-[#9E1E2B]" />
                        <span className="h-px flex-1 bg-[#C9B39B]" />
                      </div>

                      <p className="mt-4 max-w-[265px] text-sm leading-relaxed text-[#3D101A]/80">
                        {isWedding
                          ? "You are warmly invited to join our wedding celebrations, rituals, and joyful moments."
                          : `${website.names.sender} sent you a personalized surprise — crafted with memories and love just for you.`}
                      </p>

                      <button
                        type="button"
                        onClick={handleOpenEnvelope}
                        className="mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#4E1818] px-8 py-2.5 text-sm font-semibold text-[#FAF6F0] shadow-lg transition-transform hover:scale-[1.02] hover:bg-[#6E162B] active:scale-[0.98]"
                      >
                        {isWedding ? "Enter Celebration" : "Go Inside"}
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsUnfolded(false);
                        }}
                        className="mt-3 text-[11px] font-medium text-[#3D101A]/60 underline underline-offset-4 hover:text-[#3D101A]"
                      >
                        Fold letter back
                      </button>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </motion.div>
          </motion.div>
        ) : (
          /* Main Storybook Experience */
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="relative z-10"
          >
            <StoryHero
              website={website}
              badgeText={
                isWedding
                  ? `${weddingOccasion} Invitation`
                  : templateMeta?.name || "Our Love Story"
              }
              subtitle={
                isWedding
                  ? "Two hearts... One forever promise ♡"
                  : templateMeta?.tagline
                    ? `${templateMeta.tagline} ♡`
                    : "Two hearts... One beautiful story ♡"
              }
            />

            <main
              id="story-main"
              className="relative z-20 mx-auto -mt-12 max-w-4xl space-y-6 px-4 sm:-mt-16 sm:px-6"
            >
              {(website.extraData?.voiceNoteUrl ||
                previewMode ||
                slug.startsWith("demo-")) && (
                  <VoiceNoteCard
                    url={
                      website.extraData?.voiceNoteUrl || "/audio/sampleaudio.mp3"
                    }
                    senderName={website.names.sender}
                    partnerName={website.names.partner}
                    nightMode={nightMode}
                    isDemo={!website.extraData?.voiceNoteUrl}
                  />
                )}
              {website.template === "reasons" && (
                <ReasonsTemplate website={website} nightMode={nightMode} />
              )}
              {website.template === "gallery" && (
                <GalleryTemplate website={website} nightMode={nightMode} />
              )}
              {website.template === "wedding" && (
                <WeddingTemplate website={website} nightMode={nightMode} />
              )}
              {(previewMode || slug.startsWith("demo-")) &&
                website.template !== "wedding" && (
                <QrCardsTrioPreview
                  slug={slug}
                  partnerName={website.names.partner}
                  senderName={website.names.sender}
                  message={website.message}
                  nightMode={nightMode}
                />
              )}
            </main>

            <StoryFooter />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Single Floating CTA on Standalone Demo Pages */}
      {!previewMode && slug.startsWith("demo-") && (
        <div className="pointer-events-none fixed bottom-5 right-5 z-50">
          <Link
            href={`/create/${website.template}`}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#4E1818] px-5 py-2.5 text-xs font-bold text-[#FAF6F0] shadow-xl ring-1 ring-white/20 transition-transform hover:scale-[1.03]"
          >
            Use This Template →
          </Link>
        </div>
      )}

      {/* Single Floating CTA on Standalone Demo Pages */}
      {!previewMode && slug.startsWith("demo-") && (
        <div className="pointer-events-none fixed bottom-5 right-5 z-50">
          <Link
            href={`/create/${website.template}`}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-[#4E1818] px-5 py-2.5 text-xs font-bold text-[#FAF6F0] shadow-xl ring-1 ring-white/20 transition-transform hover:scale-[1.03]"
          >
            Use This Template →
          </Link>
        </div>
      )}
    </div>
  );
}
