"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Heart, Mic, Pause, Play } from "lucide-react";

const WAVE_BARS = [
  0.35, 0.6, 0.85, 0.5, 0.95, 0.7, 0.45, 0.8, 1, 0.65, 0.4, 0.75, 0.9, 0.55,
  0.7, 0.45, 0.65, 0.35,
];

function formatTime(secs: number): string {
  if (!Number.isFinite(secs) || secs < 0) return "0:00";
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}

export function VoiceNoteCard({
  url,
  senderName,
  partnerName,
  nightMode = false,
  isDemo = false,
}: {
  url?: string;
  senderName: string;
  partnerName: string;
  nightMode?: boolean;
  isDemo?: boolean;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const demoTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(url ? 0 : 18);

  useEffect(() => {
    if (!url) {
      setDuration(18);
      return;
    }
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => setCurrentTime(audio.currentTime || 0);
    const onLoadedMetadata = () => setDuration(audio.duration || 0);
    const onEnded = () => {
      setPlaying(false);
      setCurrentTime(0);
    };
    const onPause = () => setPlaying(false);
    const onPlay = () => setPlaying(true);

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("pause", onPause);
    audio.addEventListener("play", onPlay);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("pause", onPause);
      audio.removeEventListener("play", onPlay);
    };
  }, [url]);

  useEffect(() => {
    return () => {
      if (demoTimerRef.current) clearInterval(demoTimerRef.current);
    };
  }, []);

  const playDemoChime = () => {
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        const start = ctx.currentTime + i * 0.22;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.06, start + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.75);
      });
    } catch {
      // ignore audio context errors
    }
  };

  const togglePlay = async () => {
    if (!url && isDemo) {
      if (playing) {
        if (demoTimerRef.current) clearInterval(demoTimerRef.current);
        demoTimerRef.current = null;
        setPlaying(false);
      } else {
        playDemoChime();
        setPlaying(true);
        demoTimerRef.current = setInterval(() => {
          setCurrentTime((prev) => {
            if (prev >= 17) {
              if (demoTimerRef.current) clearInterval(demoTimerRef.current);
              demoTimerRef.current = null;
              setPlaying(false);
              return 0;
            }
            return prev + 1;
          });
        }, 1000);
      }
      return;
    }

    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
    } else {
      try {
        await audio.play();
      } catch {
        // ignore autoplay restrictions
      }
    }
  };

  const progress =
    duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden rounded-[1.75rem] border p-4 shadow-lg sm:p-5 ${
        nightMode
          ? "border-rose-800/60 bg-[#2d1226]/95 text-rose-50"
          : "border-[#E6D7CC] bg-gradient-to-r from-[#FAF6F0] via-[#FFF9F5] to-[#F6ECE3] text-[#2A1118] shadow-[#4E1818]/10"
      }`}
    >
      {url && <audio ref={audioRef} src={url} preload="metadata" />}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Left: Cute Voice Note Header + Play Button */}
        <div className="flex items-center gap-3.5">
          <motion.button
            type="button"
            onClick={togglePlay}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            aria-label={playing ? "Pause voice note" : "Play voice note"}
            className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#7A1830] to-[#4E1818] text-[#FAF6F0] shadow-lg shadow-[#4E1818]/30"
          >
            {playing && (
              <motion.span
                animate={{ scale: [1, 1.35], opacity: [0.5, 0] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                className="pointer-events-none absolute inset-0 rounded-full border-2 border-rose-400"
              />
            )}
            {playing ? (
              <Pause className="h-5 w-5 fill-current" />
            ) : (
              <Play className="ml-0.5 h-5 w-5 fill-current" />
            )}
          </motion.button>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                  nightMode
                    ? "bg-rose-500/20 text-rose-200"
                    : "bg-[#4E1818]/10 text-[#6E162B]"
                }`}
              >
                <Mic className="h-3 w-3" />
                Voice Note for {partnerName}
              </span>
            </div>
            <p className="mt-1 flex items-center gap-1.5 font-serif text-base font-bold sm:text-lg">
              <span>
                {!url && isDemo
                  ? `Sample Voice Note from ${senderName}`
                  : `Tap to hear ${senderName}'s voice`}
              </span>
              <Heart className="h-4 w-4 fill-rose-500 text-rose-500" />
            </p>
            {!url && isDemo && (
              <p className="text-[11px] opacity-70">
                Record your own 60s voice message in Step 4!
              </p>
            )}
          </div>
        </div>

        {/* Right: Cute Animated Waveform & Timer */}
        <div className="flex flex-1 items-center gap-3 sm:max-w-xs">
          <div
            onClick={togglePlay}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                togglePlay();
              }
            }}
            aria-label="Toggle voice note waveform"
            className="flex h-10 flex-1 cursor-pointer items-center justify-between gap-1 rounded-2xl border border-[#E5D4C8]/70 bg-white/70 px-3 py-1.5 dark:bg-black/20"
          >
            {WAVE_BARS.map((height, idx) => {
              const barPct = ((idx + 1) / WAVE_BARS.length) * 100;
              const isPassed = progress >= barPct;
              return (
                <motion.span
                  key={idx}
                  animate={
                    playing
                      ? {
                          scaleY: [
                            height,
                            Math.min(1, height + 0.45),
                            Math.max(0.25, height - 0.25),
                            height,
                          ],
                        }
                      : { scaleY: height }
                  }
                  transition={
                    playing
                      ? {
                          duration: 0.65 + (idx % 4) * 0.12,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }
                      : { duration: 0.2 }
                  }
                  style={{ height: "24px", originY: 0.5 }}
                  className={`w-1 rounded-full transition-colors ${
                    isPassed || playing
                      ? "bg-[#7A1830]"
                      : nightMode
                        ? "bg-rose-200/35"
                        : "bg-[#4E1818]/25"
                  }`}
                />
              );
            })}
          </div>

          <span className="shrink-0 font-mono text-xs font-semibold tabular-nums opacity-75">
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>
      </div>
    </motion.section>
  );
}
