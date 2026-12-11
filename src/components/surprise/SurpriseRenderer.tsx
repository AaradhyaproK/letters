"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Gift, Heart, Lock, MailOpen } from "lucide-react";
import { FloatingHearts } from "@/components/FloatingHearts";
import { StoryFooter, StoryHero } from "@/components/surprise/StoryChrome";
import { ProposalTemplate } from "@/components/surprise/templates/ProposalTemplate";
import { BirthdayTemplate } from "@/components/surprise/templates/BirthdayTemplate";
import { TimelineTemplate } from "@/components/surprise/templates/TimelineTemplate";
import { ReasonsTemplate } from "@/components/surprise/templates/ReasonsTemplate";
import { GalleryTemplate } from "@/components/surprise/templates/GalleryTemplate";
import { MUSIC_TRACKS, TEMPLATES } from "@/lib/constants";
import { parseSpotifyResource } from "@/lib/spotify";
import { WebsiteData } from "@/types/website";

interface SurpriseRendererProps {
  slug: string;
  initialWebsite: WebsiteData | null;
}

export function SurpriseRenderer({
  slug,
  initialWebsite,
}: SurpriseRendererProps) {
  const [website, setWebsite] = useState<WebsiteData | null>(initialWebsite);
  const [checkedLocal, setCheckedLocal] = useState(Boolean(initialWebsite));
  const [isOpened, setIsOpened] = useState(false);
  const [unlocked, setUnlocked] = useState(!initialWebsite?.password);
  const [passwordInput, setPasswordInput] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [nightMode, setNightMode] = useState(false);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [showSpotifyDock, setShowSpotifyDock] = useState(true);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const spotifyResource = website ? parseSpotifyResource(website.music) : null;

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

  // Increment view counter once when opened
  useEffect(() => {
    if (!website) return;
    fetch(`/api/websites/${encodeURIComponent(slug)}/view`, {
      method: "POST",
    }).catch(() => {});
  }, [slug, website]);

  // Initialize background music element (skipped when using Spotify embed)
  useEffect(() => {
    if (!website || spotifyResource) return;
    const track =
      MUSIC_TRACKS.find((t) => t.id === website.music) || MUSIC_TRACKS[0];
    const audio = new Audio(track.url);
    audio.preload = "auto";
    audio.loop = true;
    audio.volume = 0.45;
    audioRef.current = audio;
    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [website, spotifyResource]);

  const toggleMusic = async () => {
    if (spotifyResource) {
      setShowSpotifyDock((v) => !v);
      setIsPlayingMusic((v) => !v);
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlayingMusic) {
      audio.pause();
      setIsPlayingMusic(false);
    } else {
      try {
        await audio.play();
        setIsPlayingMusic(true);
      } catch {
        setIsPlayingMusic(false);
      }
    }
  };

  const handleOpenEnvelope = async () => {
    setIsOpened(true);
    if (spotifyResource) {
      setIsPlayingMusic(true);
      setShowSpotifyDock(true);
    } else if (audioRef.current && !isPlayingMusic) {
      audioRef.current
        .play()
        .then(() => setIsPlayingMusic(true))
        .catch(() => {});
    }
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
      <div className="relative flex min-h-screen items-center justify-center bg-gradient-to-br from-[#2b102f] via-[#712147] to-[#d96578] px-4">
        <FloatingHearts count={10} />
        <motion.form
          onSubmit={handlePasswordSubmit}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative z-10 w-full max-w-sm rounded-3xl border border-rose-200 bg-white/95 p-7 text-center shadow-2xl backdrop-blur-md"
        >
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-romantic text-white shadow-lg">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-4 font-serif text-2xl font-bold text-rose-950">
            Secret Surprise for {website.names.partner}
          </h1>
          <p className="mt-1.5 text-xs text-rose-950/70">
            Enter the secret password from {website.names.sender} to unlock.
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
              className="min-h-[48px] w-full rounded-xl border border-rose-200 bg-rose-50/40 px-4 text-center text-rose-950 outline-none focus:border-rose-500"
            />
            {passwordError && (
              <p className="mt-1.5 text-center text-xs font-semibold text-red-600">
                Incorrect password. Try again!
              </p>
            )}
          </div>

          <button
            type="submit"
            className="mt-4 min-h-[48px] w-full rounded-full bg-gradient-romantic px-6 py-3 text-sm font-bold text-white shadow-lg"
          >
            Unlock Surprise
          </button>
        </motion.form>
      </div>
    );
  }

  const templateMeta = TEMPLATES.find((t) => t.id === website.template);

  return (
    <div
      className={`relative min-h-screen overflow-x-hidden transition-colors duration-300 ${
        nightMode ? "bg-[#1b0c18]" : "bg-[#fff1f4]"
      }`}
    >
      <FloatingHearts count={16} />

      <AnimatePresence mode="wait">
        {!isOpened ? (
          /* Luxury Gift-Box Envelope Intro Screen */
          <motion.div
            key="envelope"
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.45 }}
            className="relative z-10 flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#2b0718] px-4 py-16 text-center"
          >
            {/* Candlelit Heart-Bokeh Background */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/romantic-heartlit-rose-proposal.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-80"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#2b0718]/65 via-[#4b0e26]/50 to-[#240614]/80"
            />

            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10 mt-6 w-full max-w-md"
            >
              {/* Main Blush Gift Card */}
              <motion.button
                type="button"
                onClick={handleOpenEnvelope}
                whileHover={{ scale: 1.015 }}
                whileTap={{ scale: 0.985 }}
                className="group relative flex w-full flex-col items-center rounded-[2rem] border border-white/85 bg-gradient-to-b from-[#fff7f9] via-[#ffecf0] to-[#ffe1e8] px-6 pb-9 pt-12 text-rose-950 shadow-[0_28px_80px_rgba(0,0,0,0.55)] sm:px-10"
              >
                {/* Overlapping Envelope Seal Medallion */}
                <div className="absolute -top-8 left-1/2 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 via-pink-500 to-purple-600 text-white shadow-[0_10px_30px_rgba(244,63,94,0.45)] ring-4 ring-white">
                  <MailOpen className="h-7 w-7" />
                </div>

                {/* Symmetric Hairline Heart Divider */}
                <div className="flex w-full items-center justify-center gap-3 text-rose-400">
                  <span className="h-px flex-1 bg-rose-300/60" />
                  <Heart className="h-3.5 w-3.5 fill-rose-400/30 text-rose-500" />
                  <span className="h-px flex-1 bg-rose-300/60" />
                </div>

                <span className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-rose-200/90 bg-white/90 px-4 py-1.5 text-xs font-bold tracking-wide text-rose-700 shadow-sm">
                  <Gift className="h-3.5 w-3.5 text-rose-500" />
                  A Special Gift For You
                </span>

                <h1 className="mt-5 flex items-center justify-center gap-2.5 font-script text-5xl font-bold text-rose-950 sm:text-6xl">
                  <span>Hey {website.names.partner}</span>
                  <Heart className="h-8 w-8 shrink-0 fill-rose-500 text-rose-500 drop-shadow-sm sm:h-9 sm:w-9" />
                </h1>
                <div className="mt-1.5 h-0.5 w-32 rounded-full bg-gradient-to-r from-transparent via-rose-400/80 to-transparent" />

                <p className="mt-5 font-serif text-sm leading-relaxed text-rose-950/80 sm:text-base">
                  {website.names.sender} sent you a personalized surprise.
                  <br />
                  <span className="italic text-rose-800/75">
                    Open it to see what&apos;s inside...
                  </span>
                </p>

                {/* Sleek Pink-to-Purple CTA Button */}
                <div className="mt-7 w-full">
                  <span className="inline-flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-rose-500 via-pink-500 to-purple-600 px-6 py-3 text-sm font-bold text-white shadow-[0_12px_30px_rgba(244,63,94,0.35)] ring-2 ring-white/80 transition-transform group-hover:scale-[1.02]">
                    <Gift className="h-4 w-4" />
                    <span className="opacity-45">|</span>
                    <span>Tap to Open Your Surprise</span>
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </motion.button>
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
              badgeText={templateMeta?.name || "Our Love Story"}
              subtitle={
                templateMeta?.tagline
                  ? `${templateMeta.tagline} ♡`
                  : "Two hearts... One beautiful story ♡"
              }
              nightMode={nightMode}
              onToggleNightMode={() => setNightMode((v) => !v)}
              isPlayingMusic={isPlayingMusic}
              onToggleMusic={toggleMusic}
            />

            <main
              id="story-main"
              className="relative z-20 mx-auto -mt-12 max-w-4xl px-4 sm:-mt-16 sm:px-6"
            >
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
            </main>

            <StoryFooter />

            {/* Floating Spotify Player Dock (when Spotify song link was chosen) */}
            {spotifyResource && showSpotifyDock && (
              <div className="fixed bottom-4 left-4 z-40 w-[300px] overflow-hidden rounded-2xl border border-rose-200/80 bg-black/80 shadow-2xl backdrop-blur-md sm:w-[340px]">
                <iframe
                  title="Spotify romantic song"
                  src={spotifyResource.embedUrl}
                  width="100%"
                  height="80"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  className="block border-0"
                />
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
