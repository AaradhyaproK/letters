"use client";

import { Music, Pause, Play, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { MUSIC_TRACKS } from "@/lib/constants";

interface MusicPlayerProps {
  trackId: string;
  autoStart?: boolean;
}

export function MusicPlayer({ trackId, autoStart = false }: MusicPlayerProps) {
  const track =
    MUSIC_TRACKS.find((t) => t.id === trackId) || MUSIC_TRACKS[0];
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    const audio = new Audio(track.url);
    audio.loop = true;
    audio.volume = 0.45;
    audioRef.current = audio;

    if (autoStart) {
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }

    return () => {
      audio.pause();
      audioRef.current = null;
    };
  }, [track.url, autoStart]);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
      className="fixed bottom-4 left-4 z-40 flex items-center gap-2.5 rounded-full border border-rose-200/80 bg-white/90 px-3.5 py-2 text-xs font-semibold text-rose-950 shadow-lg shadow-rose-500/15 backdrop-blur-md transition-transform hover:scale-105 active:scale-95"
    >
      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-romantic text-white">
        {isPlaying ? (
          <Pause className="h-3.5 w-3.5" />
        ) : (
          <Play className="h-3.5 w-3.5 translate-x-0.5" />
        )}
      </span>
      <span className="max-w-[120px] truncate">{track.title}</span>
      {isPlaying ? (
        <Volume2 className="h-3.5 w-3.5 animate-pulse text-rose-500" />
      ) : (
        <Music className="h-3.5 w-3.5 text-rose-400" />
      )}
    </button>
  );
}
