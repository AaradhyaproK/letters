"use client";

import Link from "next/link";
import { Menu, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#E8DAD0] bg-[#FAF6F0]/90 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 font-serif text-xl font-bold tracking-tight text-[#2A1118]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo.png"
            alt="LoveLink logo"
            width={40}
            height={40}
            className="h-10 w-10 object-contain drop-shadow-sm"
          />
          <span>
            Love<span className="text-gradient-romantic">Link</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-medium text-[#2A1118]/80 md:flex">
          <Link
            href="/templates"
            className="transition-colors hover:text-[#6E162B]"
          >
            Templates
          </Link>
          <Link
            href="/#pricing"
            className="transition-colors hover:text-[#6E162B]"
          >
            Pricing
          </Link>
          <Link href="/#faq" className="transition-colors hover:text-[#6E162B]">
            FAQ
          </Link>
          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 rounded-full bg-gradient-romantic px-5 py-2.5 text-sm font-semibold text-[#FAF6F0] shadow-md shadow-[#4E1818]/20 transition-transform hover:scale-[1.03] active:scale-[0.98]"
          >
            <Sparkles className="h-4 w-4" />
            Create Now
          </Link>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-rose-100 text-rose-900 md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-rose-100 bg-white px-4 pb-5 pt-3 md:hidden"
          >
            <div className="flex flex-col gap-3 text-base font-medium text-rose-950">
              <Link
                href="/templates"
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 hover:bg-rose-50"
              >
                Templates
              </Link>
              <Link
                href="/#pricing"
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 hover:bg-rose-50"
              >
                Pricing (₹49 – ₹69)
              </Link>
              <Link
                href="/#faq"
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2.5 hover:bg-rose-50"
              >
                FAQ
              </Link>
              <Link
                href="/create"
                onClick={() => setOpen(false)}
                className="mt-1 flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-gradient-romantic px-5 py-3 text-center font-semibold text-white shadow-lg shadow-rose-500/25"
              >
                <Sparkles className="h-4 w-4" />
                Create Your Gift Website
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
