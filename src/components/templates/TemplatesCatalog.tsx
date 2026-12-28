"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Eye, Sparkles } from "lucide-react";
import { TEMPLATES } from "@/lib/constants";
import { BASE_PRICE, WEDDING_BASE_PRICE, isWeddingTemplate } from "@/lib/pricing";
import type { TemplateMeta } from "@/types/website";

type CategoryId = "all" | "wedding" | "birthday" | "love";

const CATEGORY_GROUPS: {
  id: Exclude<CategoryId, "all">;
  title: string;
  subtitle: string;
  priceLabel: string;
  ids: string[];
}[] = [
  {
    id: "wedding",
    title: "Royal & Sacred Wedding Invitations",
    subtitle:
      "3D swinging doors, ceremony scrolls, live countdowns, Google Maps venue & 1-tap WhatsApp RSVP.",
    priceLabel: `₹${WEDDING_BASE_PRICE} one-time`,
    ids: ["royal-gateway", "kedarnath", "ram-mandir", "wedding"],
  },
  {
    id: "birthday",
    title: "Birthday Surprises",
    subtitle:
      "Northern Lights aurora doors, floating wish lanterns, candlelit royal cake & downloadable keepsake card.",
    priceLabel: `₹${BASE_PRICE} one-time`,
    ids: ["birthday"],
  },
  {
    id: "love",
    title: "Proposals, Anniversaries & Photo Keepsakes",
    subtitle:
      "Interactive wax-sealed proposals, love story timelines, handwritten reason decks & 3D photo albums.",
    priceLabel: `₹${BASE_PRICE} one-time`,
    ids: ["proposal", "timeline", "reasons", "gallery"],
  },
];

function TemplateCard({
  tpl,
  eager = false,
}: {
  tpl: TemplateMeta;
  eager?: boolean;
}) {
  const price = isWeddingTemplate(tpl.id) ? WEDDING_BASE_PRICE : BASE_PRICE;

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-[#E8DAD0] bg-white shadow-lg shadow-[#4E1818]/5 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-[#4E1818]/10">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5EFE6]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tpl.previewImage}
          alt={`${tpl.name} personalised gift website preview`}
          width={900}
          height={560}
          fetchPriority={eager ? "high" : "auto"}
          loading={eager ? "eager" : "lazy"}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
        <span className="absolute left-4 top-4 rounded-full bg-[#FAF6F0]/95 px-3 py-1 text-xs font-bold text-[#5E1423] shadow-sm">
          {tpl.badge}
        </span>
        <span className="absolute right-4 top-4 rounded-full bg-[#2A1118]/85 px-2.5 py-1 text-xs font-bold text-[#F7DDA1] shadow-sm backdrop-blur-sm">
          ₹{price}
        </span>
        <div className="absolute bottom-3 left-4 right-4 text-white">
          <h3 className="font-serif text-2xl font-bold">{tpl.name}</h3>
          <p className="text-xs text-white/85">{tpl.tagline}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <p className="text-sm leading-relaxed text-[#2A1118]/75">
            {tpl.description}
          </p>
          <ul className="mt-4 space-y-2 text-xs font-medium text-[#2A1118]/80">
            {tpl.features.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <Check className="h-4 w-4 shrink-0 text-[#7A1830]" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-6 space-y-2.5">
          <div className="flex items-center gap-3">
            <Link
              href={`/s/${tpl.demoSlug}`}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#DFCFC3] bg-[#FAF6F0] px-4 py-2.5 text-sm font-semibold text-[#4E1818] transition-colors hover:bg-[#F1E6DB]"
            >
              <Eye className="h-4 w-4" />
              Live Demo
            </Link>
            <Link
              href={`/create/${tpl.id}`}
              className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-1.5 rounded-full bg-gradient-romantic px-4 py-2.5 text-sm font-semibold text-[#FAF6F0] shadow-md shadow-[#4E1818]/20 transition-transform hover:scale-[1.02]"
            >
              Create This
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <Link
            href={`/templates/${tpl.id}`}
            className="block text-center text-xs font-semibold text-[#7A1830] hover:underline"
          >
            Read {tpl.name} guide &amp; FAQs →
          </Link>
        </div>
      </div>
    </article>
  );
}

export function TemplatesCatalog() {
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");

  const visibleGroups =
    activeCategory === "all"
      ? CATEGORY_GROUPS
      : CATEGORY_GROUPS.filter((g) => g.id === activeCategory);

  return (
    <div className="mt-8">
      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center justify-center gap-2">
        {[
          { id: "all" as const, label: `All Templates (${TEMPLATES.length})` },
          { id: "wedding" as const, label: "Wedding Invitations (4)" },
          { id: "birthday" as const, label: "Birthday Surprises (1)" },
          { id: "love" as const, label: "Love & Anniversary (4)" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveCategory(tab.id)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition-all sm:text-sm ${
              activeCategory === tab.id
                ? "bg-[#4E1818] text-[#FAF6F0] shadow-md"
                : "border border-[#DFCFC3] bg-white text-[#4E1818] hover:bg-[#FAF6F0]"
            }`}
          >
            {tab.label}
          </button>
        ))}

        <Link
          href="/games"
          className="inline-flex items-center gap-1.5 rounded-full border border-[#D4AF37]/70 bg-[#FFFDF7] px-4 py-2 text-xs font-bold text-[#7A1830] shadow-sm transition hover:bg-[#FAF0DE] sm:text-sm"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#B77E22]" />
          Couple Games (₹9)
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Categorized Sections */}
      <div className="mt-10 space-y-14">
        {visibleGroups.map((group, groupIdx) => {
          const items = group.ids
            .map((id) => TEMPLATES.find((t) => t.id === id))
            .filter((t): t is TemplateMeta => Boolean(t));

          return (
            <section key={group.id} id={`category-${group.id}`}>
              <div className="mb-6 flex flex-col justify-between gap-2 border-b border-[#E8DAD0] pb-4 sm:flex-row sm:items-end">
                <div>
                  <h2 className="font-serif text-2xl font-bold text-[#2A1118] sm:text-3xl">
                    {group.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#2A1118]/70">
                    {group.subtitle}
                  </p>
                </div>
                <span className="inline-flex w-fit shrink-0 items-center rounded-full border border-[#DFCFC3] bg-white px-3.5 py-1 text-xs font-bold text-[#7A1830] shadow-sm">
                  {group.priceLabel}
                </span>
              </div>

              <div className="grid gap-7 md:grid-cols-2 lg:grid-cols-3">
                {items.map((tpl, idx) => (
                  <TemplateCard
                    key={tpl.id}
                    tpl={tpl}
                    eager={groupIdx === 0 && idx < 3}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
