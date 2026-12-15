"use client";

import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { FAQS } from "@/lib/constants";

export function FaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="mx-auto max-w-3xl space-y-3">
      {FAQS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q}
            className="overflow-hidden rounded-2xl border border-rose-100 bg-white shadow-sm"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex min-h-[56px] w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold text-rose-950 transition-colors hover:bg-rose-50/40"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-rose-500 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            <div
              className={`border-t border-rose-50 px-5 pb-4 pt-3 text-sm leading-relaxed text-rose-950/75 ${
                isOpen ? "block" : "hidden"
              }`}
            >
              {item.a}
            </div>
          </div>
        );
      })}
    </div>
  );
}
