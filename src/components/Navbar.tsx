"use client";

import Link from "next/link";
import { BASE_PRICE, WEDDING_BASE_PRICE } from "@/lib/pricing";
import {
  ArrowRight,
  ChevronDown,
  HelpCircle,
  Heart,
  LayoutGrid,
  Menu,
  MessageCircle,
  Settings2,
  Sparkles,
  Tag,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const NAV_ITEMS = [
  {
    href: "/s/demo-gateway",
    label: "Wedding Invites",
    subtitle: "3D Royal Palace wedding invitation",
    icon: Sparkles,
  },
  {
    href: "/templates",
    label: "Templates",
    subtitle: "Handcrafted interactive designs",
    icon: LayoutGrid,
  },
  {
    href: "/#pricing",
    label: "Pricing",
    subtitle: `Gifts from ₹${BASE_PRICE} · Weddings from ₹${WEDDING_BASE_PRICE}`,
    icon: Tag,
  },
  {
    href: "/#faq",
    label: "FAQ",
    subtitle: "QR cards, templates & privacy answers",
    icon: HelpCircle,
  },
  {
    href: "/manage",
    label: "Manage Link",
    subtitle: "Edit photos, message or settings",
    icon: Settings2,
  },
];

const WEDDING_WEBSITES = [
  {
    name: "Royal Gateway Palace",
    tagline: "3D Peacock Doors & Sunset Palace",
    href: "/s/demo-gateway",
    image: "/images/gateway/gateway-peacock-arch-desktop.webp",
  },
  {
    name: "Kedarnath Wedding",
    tagline: "Temple Doors & Himalayan Sunrise",
    href: "/s/demo-kedarnath",
    image: "/images/kedarnath/sunrise.webp",
  },
  {
    name: "Ram Mandir Wedding",
    tagline: "Ayodhya Sandstone & Golden Diyas",
    href: "/s/demo-ram-mandir",
    image: "/images/ram-mandir/ram-mandir-thumbnail.webp",
  },
  {
    name: "Classic Royal Wedding",
    tagline: "Sacred Kalash Crest & RSVP",
    href: "/s/demo-wedding",
    image: "/images/wedding/wedding-invite.webp",
  },
];

const QUICK_DEMOS = [
  { label: "Royal Wedding", href: "/s/demo-gateway" },
  { label: "Kedarnath", href: "/s/demo-kedarnath" },
  { label: "Proposal", href: "/s/demo-proposal" },
  { label: "Birthday", href: "/s/demo-birthday" },
  { label: "Story", href: "/s/demo-timeline" },
  { label: "Album", href: "/s/demo-gallery" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    lastScrollY.current = window.scrollY;
    const onScroll = () => {
      const currentY = window.scrollY;
      setScrolled(currentY > 12);

      if (currentY <= 80) {
        setHidden(false);
      } else if (currentY > lastScrollY.current + 6) {
        setHidden(true);
      } else if (currentY < lastScrollY.current - 6) {
        setHidden(false);
      }

      lastScrollY.current = currentY;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const whatsappNumber =
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919511779317";

  return (
    <>
      <header
        className={`sticky top-0 z-40 w-full border-b transition-all duration-300 ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        } ${
          scrolled
            ? "border-[#DFCFC3] bg-[#FAF6F0]/95 shadow-md shadow-[#4E1818]/8 backdrop-blur-xl"
            : "border-[#E8DAD0] bg-[#FAF6F0]/90 backdrop-blur-lg"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="flex items-center gap-2 font-serif text-xl font-bold tracking-tight text-[#2A1118]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/logo.svg"
              alt="LoveLink logo"
              width={40}
              height={40}
              className="h-10 w-10 object-contain drop-shadow-sm"
            />
            <span>
              Love<span className="text-gradient-romantic">Link</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-4 text-sm font-medium lg:gap-7 text-[#2A1118]/80 md:flex">
            <Link
              href="/templates"
              className="transition-colors hover:text-[#6E162B]"
            >
              Templates
            </Link>
            <div className="group relative">
              <Link
                href="/templates#category-wedding"
                className="inline-flex items-center gap-1 py-2 transition-colors hover:text-[#6E162B]"
              >
                Wedding Invites
                <ChevronDown className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-180" />
              </Link>

              {/* Hover Showcase of All 4 Wedding Websites */}
              <div className="pointer-events-none invisible absolute left-1/2 top-full z-[100] w-[420px] -translate-x-1/2 pt-2 opacity-0 transition-all duration-200 group-hover:pointer-events-auto group-hover:visible group-hover:opacity-100">
                <div className="overflow-hidden rounded-3xl border border-[#DFCFC3] bg-[#FFFDF9] p-3 shadow-[0_24px_60px_rgba(42,17,24,0.22)]">
                  <div className="mb-2 flex items-center justify-between px-2 pt-1">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#7A1830]">
                      Royal &amp; Sacred Wedding Invites
                    </span>
                    <span className="rounded-full bg-[#FAF0DE] px-2 py-0.5 text-[10px] font-bold text-[#7E281B]">
                      ₹199 One-Time
                    </span>
                  </div>
                  <div className="grid gap-1.5">
                    {WEDDING_WEBSITES.map((w) => (
                      <Link
                        key={w.href}
                        href={w.href}
                        className="flex items-center gap-3 rounded-2xl p-2 transition-colors hover:bg-[#FAF6F0]"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={w.image}
                          alt={w.name}
                          className="h-12 w-20 shrink-0 rounded-xl border border-[#E8DAD0] object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="font-serif text-sm font-bold text-[#2A1118]">
                            {w.name}
                          </p>
                          <p className="truncate text-xs text-[#2A1118]/65">
                            {w.tagline}
                          </p>
                        </div>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#7A1830]" />
                      </Link>
                    ))}
                  </div>
                  <div className="mt-2 border-t border-[#EDE0D6] pt-2 text-center">
                    <Link
                      href="/templates#category-wedding"
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#7A1830] hover:underline"
                    >
                      Compare all wedding invites
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
            <Link
              href="/games"
              className="transition-colors hover:text-[#6E162B]"
            >
              Couple Games
            </Link>
            <Link
              href="/#pricing"
              className="transition-colors hover:text-[#6E162B]"
            >
              Pricing
            </Link>
            <Link
              href="/#faq"
              className="transition-colors hover:text-[#6E162B]"
            >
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

          <div className="flex items-center gap-2 md:hidden">
            <Link
              href="/create"
              className="inline-flex items-center gap-1 rounded-full bg-gradient-romantic px-3.5 py-2 text-xs font-semibold text-[#FAF6F0] shadow-sm shadow-[#4E1818]/20"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Create</span>
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#DECFC0] bg-white/90 text-[#4E1818] shadow-sm transition-transform active:scale-95"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Luxury Mobile Slide-Over Keepsake Drawer */}
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setOpen(false)}
              className="absolute inset-0 bg-[#1B050B]/55 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              role="dialog"
              aria-label="Mobile navigation menu"
              className="absolute inset-y-0 right-0 flex w-[88vw] max-w-sm flex-col justify-between overflow-y-auto border-l border-[#E5D7C6] bg-[#FAF6F0] p-5 shadow-2xl"
            >
              <div className="space-y-5">
                {/* Drawer Header */}
                <div className="flex items-center justify-between border-b border-[#E8DAD0] pb-4">
                  <Link
                    href="/"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-2.5"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/logo.svg"
                      alt="LoveLink"
                      width={36}
                      height={36}
                      className="h-9 w-9 object-contain"
                    />
                    <div>
                      <p className="font-serif text-lg font-bold leading-none text-[#2A1118]">
                        Love<span className="text-gradient-romantic">Link</span>
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-[#7D4E57]">
                        Invitations &amp; personal gifts
                      </p>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    aria-label="Close navigation menu"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DECFC0] bg-white text-[#4E1818] shadow-sm transition-transform active:scale-90"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Featured Hero CTA Card */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.08 }}
                >
                  <Link
                    href="/create"
                    onClick={() => setOpen(false)}
                    className="group relative block overflow-hidden rounded-2xl bg-gradient-romantic p-4 text-[#FAF6F0] shadow-lg shadow-[#4E1818]/25"
                  >
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200">
                        <Heart className="h-3 w-3 fill-amber-200" />
                        Gifts from ₹{BASE_PRICE} · Invites from ₹{WEDDING_BASE_PRICE}
                      </span>
                      <ArrowRight className="h-4 w-4 text-amber-200 transition-transform group-hover:translate-x-1" />
                    </div>
                    <p className="mt-2.5 font-serif text-lg font-bold leading-snug">
                      Create an invitation or gift
                    </p>
                    <p className="mt-1 text-xs text-rose-100/85">
                      Add your photos and message, then share a link.
                    </p>
                  </Link>
                </motion.div>

                {/* Staggered Nav Cards */}
                <nav className="space-y-2">
                  {NAV_ITEMS.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <motion.div
                        key={item.href}
                        initial={{ opacity: 0, x: 18 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + idx * 0.05 }}
                      >
                        <Link
                          href={item.href}
                          onClick={() => setOpen(false)}
                          className="flex items-center gap-3.5 rounded-2xl border border-[#E8DAD0]/80 bg-white/85 px-3.5 py-3 transition-all hover:border-[#C9A89D] hover:bg-white active:scale-[0.98]"
                        >
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE6] text-[#6E162B]">
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#2A1118]">
                              {item.label}
                            </p>
                            <p className="truncate text-[11px] text-[#7D4E57]">
                              {item.subtitle}
                            </p>
                          </div>
                          <ArrowRight className="h-4 w-4 text-[#B69199]" />
                        </Link>
                      </motion.div>
                    );
                  })}
                </nav>

                {/* Quick Live Demos */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="rounded-2xl border border-[#E8DAD0] bg-[#F5EFE6]/70 p-3.5"
                >
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#7D4E57]">
                    Try Live Demos
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {QUICK_DEMOS.map((demo) => (
                      <Link
                        key={demo.href}
                        href={demo.href}
                        onClick={() => setOpen(false)}
                        className="rounded-full border border-[#DECFC0] bg-white px-3 py-1.5 text-xs font-semibold text-[#4E1818] shadow-sm transition-colors hover:bg-[#4E1818] hover:text-white"
                      >
                        {demo.label}
                      </Link>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* Drawer Footer Support */}
              <div className="mt-6 border-t border-[#E8DAD0] pt-4">
                <a
                  href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(
                    "Hi LoveLink! I need help with my surprise website ❤️"
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full border border-[#25D366]/30 bg-[#25D366]/10 px-4 py-2.5 text-xs font-semibold text-[#166534] transition-colors hover:bg-[#25D366] hover:text-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Need Help? Chat on WhatsApp</span>
                </a>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
