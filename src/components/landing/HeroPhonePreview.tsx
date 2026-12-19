"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Heart, RotateCcw, Wifi } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

type SimTab =
  | "royal-gateway"
  | "kedarnath"
  | "proposal"
  | "birthday"
  | "gallery"
  | "reasons"
  | "timeline"
  | "wedding";

const SIM_TABS: {
  id: SimTab;
  label: string;
  demoSlug: string;
  badge: string;
}[] = [
  {
    id: "royal-gateway",
    label: "Royal Wedding",
    demoSlug: "demo-gateway",
    badge: "ROYAL PALACE WEDDING INVITATION",
  },
  {
    id: "kedarnath",
    label: "Kedarnath",
    demoSlug: "demo-kedarnath",
    badge: "KEDARNATH WEDDING INVITATION",
  },
  {
    id: "proposal",
    label: "Proposal",
    demoSlug: "demo-proposal",
    badge: "A PROPOSAL NOTE FOR YOU",
  },
  {
    id: "birthday",
    label: "Birthday",
    demoSlug: "demo-birthday",
    badge: "A BIRTHDAY NOTE FOR YOU",
  },
  {
    id: "gallery",
    label: "Album",
    demoSlug: "demo-gallery",
    badge: "OUR PHOTO ALBUM",
  },
  {
    id: "reasons",
    label: "Reasons",
    demoSlug: "demo-reasons",
    badge: "REASONS I LOVE YOU",
  },
  {
    id: "timeline",
    label: "Story",
    demoSlug: "demo-timeline",
    badge: "OUR LOVE STORY",
  },
  {
    id: "wedding",
    label: "Wedding",
    demoSlug: "demo-wedding",
    badge: "SHUBH VIVAH INVITATION",
  },
];

export function HeroPhonePreview() {
  const [activeTab, setActiveTab] = useState<SimTab>("royal-gateway");
  const [iframeActive, setIframeActive] = useState(true);
  const [reloadKey, setReloadKey] = useState(0);

  const currentTab = SIM_TABS.find((t) => t.id === activeTab) || SIM_TABS[0];

  const activateDemo = (tab: SimTab) => {
    setActiveTab(tab);
    setIframeActive(true);
    trackEvent("demo_open", { source: "hero_phone", template: tab });
  };

  return (
    <div className="mx-auto flex w-full max-w-[380px] flex-col items-center">
      {/* Side-by-Side Template Pills */}
      <div className="mb-4 flex flex-wrap items-center justify-center gap-1.5">
        {SIM_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => activateDemo(tab.id)}
            className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold transition-all ${
              activeTab === tab.id
                ? "bg-[#4E1818] text-[#FAF6F0] shadow-md"
                : "border border-[#DFCFC3] bg-white text-[#4E1818]/80 hover:bg-[#FAF6F0]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Realistic iPhone Hardware Chassis */}
      <div className="relative mx-auto w-[306px]">
        {/* Left Hardware Buttons (Mute + Volume Up/Down) */}
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-[96px] h-6 w-[3px] rounded-l-sm bg-[#3A2227]"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-[134px] h-11 w-[3px] rounded-l-sm bg-[#3A2227]"
        />
        <span
          aria-hidden="true"
          className="absolute -left-[3px] top-[188px] h-11 w-[3px] rounded-l-sm bg-[#3A2227]"
        />
        {/* Right Hardware Power Button */}
        <span
          aria-hidden="true"
          className="absolute -right-[3px] top-[148px] h-16 w-[3px] rounded-r-sm bg-[#3A2227]"
        />

        {/* Metallic Outer Frame */}
        <div className="rounded-[3rem] bg-gradient-to-b from-[#3E282C] via-[#1C1214] to-[#2F1E22] p-[3px] shadow-[0_32px_75px_rgba(42,17,24,0.38)]">
          {/* Inner Black Bezel */}
          <div className="relative overflow-hidden rounded-[2.82rem] bg-[#0B090A] p-[9px] ring-1 ring-white/10">
            {/* Edge-to-Edge Glass Screen */}
            <div className="relative flex h-[560px] w-[282px] flex-col overflow-hidden rounded-[2.25rem] bg-[#1B0308]">
              {/* Dedicated iOS Status Bar + Dynamic Island Safe Area */}
              <div className="relative z-30 flex h-9 shrink-0 items-center justify-between bg-[#1B0308] px-5 pt-1 text-[10px] font-semibold text-white">
                <span className="tracking-tight">9:41</span>

                {/* Dynamic Island Pill with Camera Lens */}
                <div className="flex h-[20px] w-[82px] items-center justify-end rounded-full bg-black px-2 shadow-inner ring-1 ring-white/10">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#121826] ring-1 ring-[#2B3752]" />
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="flex items-end gap-[1.5px]">
                    <span className="h-1 w-[2px] rounded-xs bg-white" />
                    <span className="h-1.5 w-[2px] rounded-xs bg-white" />
                    <span className="h-2 w-[2px] rounded-xs bg-white" />
                    <span className="h-2.5 w-[2px] rounded-xs bg-white" />
                  </span>
                  <Wifi className="h-3 w-3" />
                  <span className="flex items-center">
                    <span className="flex h-2.5 w-4 items-center rounded-[3px] border border-white/80 p-[1px]">
                      <span className="h-full w-full rounded-[1px] bg-white" />
                    </span>
                    <span className="ml-[1px] h-1 w-[1.5px] rounded-r-xs bg-white/80" />
                  </span>
                </div>
              </div>

              {/* Fast Lightweight Initial Facade -> Loads Live Iframe on Tap */}
              <div className="relative flex-1 overflow-hidden">
                {iframeActive ? (
                  <iframe
                    key={`${currentTab.demoSlug}-${reloadKey}`}
                    src={`/s/${currentTab.demoSlug}`}
                    title={`${currentTab.label} Live Mobile Demo`}
                    className="h-[696px] w-[375px] origin-top-left border-0 bg-[#FAF6F0]"
                    style={{ transform: "scale(0.752)" }}
                  />
                ) : (
                  <div className="relative flex h-full w-full flex-col items-center justify-center p-5 text-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={
                        activeTab === "royal-gateway"
                          ? "/images/gateway/gateway-peacock-arch.webp"
                          : "/images/editorial/romantic-letter-backdrop.webp"
                      }
                      alt={
                        activeTab === "royal-gateway"
                          ? "LoveLink Royal Palace Wedding Invitation preview"
                          : "LoveLink wax-sealed letter preview"
                      }
                      fetchPriority="high"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#1B0308]/35 via-transparent to-[#1B0308]/55" />

                    <div className="relative z-10 w-full rounded-2xl border border-[#E5D7C6] bg-[#F8F2E7]/95 px-5 py-7 text-[#3D101A] shadow-2xl backdrop-blur-sm">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-2 rounded-xl border border-[#C9B39B]/45"
                      />
                      <div className="relative z-10">
                        <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#7A1830]/75">
                          {currentTab.badge}
                        </p>
                        <h3 className="mt-2 font-serif text-3xl font-bold text-[#3D101A]">
                          {activeTab === "royal-gateway"
                            ? "Rahul & Priya"
                            : "Hey Priya,"}
                        </h3>

                        <div className="relative my-5 flex items-center justify-center">
                          <span className="h-px w-full bg-[#D5C3AE]" />
                          <span className="absolute flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#A81D24] to-[#630B10] shadow-md ring-4 ring-[#F8F2E7]">
                            <Heart className="h-4 w-4 fill-[#DF5C63] text-[#F5B8BC]" />
                          </span>
                        </div>

                        <p className="font-serif text-[11px] italic text-[#3D101A]/75">
                          {activeTab === "royal-gateway"
                            ? "18 Dec 2026 • Udaipur, Rajasthan"
                            : "Sealed with love by Aarav"}
                        </p>

                        <button
                          type="button"
                          onClick={() => activateDemo(activeTab)}
                          className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#4E1818] px-4 py-2.5 text-xs font-semibold text-[#FAF6F0] shadow-md transition-transform hover:scale-[1.02]"
                        >
                          Load Interactive Demo
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Subtle Floating Replay Button */}
              {iframeActive && (
                <button
                  type="button"
                  onClick={() => setReloadKey((k) => k + 1)}
                  aria-label="Replay demo"
                  title="Replay demo"
                  className="absolute bottom-5 right-3 z-30 flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white shadow-lg backdrop-blur-md transition-transform hover:scale-105"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}

              {/* iOS Home Indicator Bar */}
              <div className="pointer-events-none absolute inset-x-0 bottom-1.5 z-30 flex justify-center">
                <div className="h-1 w-24 rounded-full bg-white/60 shadow" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <Link
        href={`/s/${currentTab.demoSlug}`}
        onClick={() =>
          trackEvent("demo_open", {
            source: "hero_fullscreen_link",
            template: activeTab,
          })
        }
        className="mt-3.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1830] hover:text-[#4E1818]"
      >
        Open {currentTab.label} Fullscreen
        <ExternalLink className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
