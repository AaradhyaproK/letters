"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Lock } from "lucide-react";
import { FloatingHearts } from "@/components/FloatingHearts";
import { StoryFooter, StoryHero } from "@/components/surprise/StoryChrome";
import { ProposalTemplate } from "@/components/surprise/templates/ProposalTemplate";
import { BirthdayTemplate } from "@/components/surprise/templates/BirthdayTemplate";
import { TimelineTemplate } from "@/components/surprise/templates/TimelineTemplate";
import { ReasonsTemplate } from "@/components/surprise/templates/ReasonsTemplate";
import { GalleryTemplate } from "@/components/surprise/templates/GalleryTemplate";
import { WeddingTemplate } from "@/components/surprise/templates/WeddingTemplate";
import { CoupleQuizTemplate } from "@/components/surprise/templates/CoupleQuizTemplate";
import { ScratchCouponsTemplate } from "@/components/surprise/templates/ScratchCouponsTemplate";
import { SpinWheelTemplate } from "@/components/surprise/templates/SpinWheelTemplate";
import { WhosMoreLikelyTemplate } from "@/components/surprise/templates/WhosMoreLikelyTemplate";
import { CoupleWrappedTemplate } from "@/components/surprise/templates/CoupleWrappedTemplate";
import { VoiceNoteCard } from "@/components/surprise/VoiceNoteCard";
import { QrCardsTrioPreview } from "@/components/create/KeepsakeQrCard";
import { TEMPLATES } from "@/lib/constants";
import { WebsiteData } from "@/types/website";

interface SurpriseRendererProps {
  slug: string;
  initialWebsite: WebsiteData | null;
  previewMode?: boolean;
}

export function SurpriseRenderer({
  slug,
  initialWebsite,
  previewMode = false,
}: SurpriseRendererProps) {
  const [website, setWebsite] = useState<WebsiteData | null>(initialWebsite);
  const [checkedLocal, setCheckedLocal] = useState(Boolean(initialWebsite));
  const [isUnfolded, setIsUnfolded] = useState(false);
  const [isOpened, setIsOpened] = useState(false);
  const [unlocked, setUnlocked] = useState(!initialWebsite?.password);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const nightMode = false;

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

  const templateMeta = TEMPLATES.find((t) => t.id === website.template);
  const isWedding = website.template === "wedding";
  const weddingOccasion = (
    website.specialDate?.split("|")[1] || "Royal Wedding"
  ).trim();
  const noteBadgeLabel =
    website.template === "wedding"
      ? `${weddingOccasion.toUpperCase()} INVITATION`
      : website.template === "proposal"
        ? "A PROPOSAL NOTE FOR YOU"
        : website.template === "birthday"
          ? "A BIRTHDAY NOTE FOR YOU"
          : website.template === "timeline"
            ? "OUR LOVE STORY FOR YOU"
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
        {!isOpened ? (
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
              {website.template === "proposal" && (
                <ProposalTemplate website={website} nightMode={nightMode} />
              )}
              {website.template === "birthday" && (
                <BirthdayTemplate website={website} nightMode={nightMode} />
              )}
              {website.template === "timeline" && (
                <TimelineTemplate website={website} nightMode={nightMode} />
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
