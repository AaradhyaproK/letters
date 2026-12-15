import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#E8DAD0] bg-[#F5EFE6]/80 py-12 text-sm text-[#2A1118]/75">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 font-serif text-lg font-bold text-[#2A1118]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo.svg"
                alt="LoveLink logo"
                width={32}
                height={32}
                loading="lazy"
                className="h-8 w-8 object-contain"
              />
              <span>LoveLink</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#2A1118]/65">
              Personalised digital love-letter websites, 60-second voice notes,
              royal wedding invites, and printable QR keepsake cards.
            </p>
          </div>

          {/* Product */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#7A1830]">
              Create &amp; Manage
            </p>
            <ul className="mt-3 space-y-2 text-xs font-medium">
              <li>
                <Link href="/templates" className="hover:text-rose-700">
                  All 6 Templates
                </Link>
              </li>
              <li>
                <Link href="/create" className="hover:text-rose-700">
                  Create Gift
                </Link>
              </li>
              <li>
                <Link href="/games" className="hover:text-rose-700">
                  Couple Games (₹9)
                </Link>
              </li>
              <li>
                <Link href="/quiz" className="hover:text-rose-700">
                  Couple Quiz (₹9)
                </Link>
              </li>
              <li>
                <Link href="/games/scratch-coupons" className="hover:text-rose-700">
                  Scratch Love Coupons (₹9)
                </Link>
              </li>
              <li>
                <Link href="/games/spin-wheel" className="hover:text-rose-700">
                  Spin the Date Wheel (₹9)
                </Link>
              </li>
              <li>
                <Link href="/games/whos-more-likely" className="hover:text-rose-700">
                  Who&apos;s More Likely To? (₹9)
                </Link>
              </li>
              <li>
                <Link href="/games/couple-wrapped" className="hover:text-rose-700">
                  Couple Wrapped (₹9)
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="hover:text-rose-700">
                  Pricing (From ₹49)
                </Link>
              </li>
              <li>
                <Link href="/manage" className="hover:text-rose-700">
                  Edit / Delete Link
                </Link>
              </li>
            </ul>
          </div>

          {/* Gift Ideas */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#7A1830]">
              Gift Ideas
            </p>
            <ul className="mt-3 space-y-2 text-xs font-medium">
              <li>
                <Link href="/gift-for-girlfriend" className="hover:text-rose-700">
                  Gift for Girlfriend
                </Link>
              </li>
              <li>
                <Link href="/gift-for-wife" className="hover:text-rose-700">
                  Gift for Wife
                </Link>
              </li>
              <li>
                <Link href="/valentines-day-gift" className="hover:text-rose-700">
                  Valentine&apos;s Day Gift
                </Link>
              </li>
              <li>
                <Link
                  href="/birthday-gift-for-girlfriend"
                  className="hover:text-rose-700"
                >
                  Birthday Gift for Girlfriend
                </Link>
              </li>
              <li>
                <Link
                  href="/anniversary-gift-for-wife"
                  className="hover:text-rose-700"
                >
                  Anniversary Gift for Wife
                </Link>
              </li>
              <li>
                <Link
                  href="/digital-wedding-invitation-india"
                  className="hover:text-rose-700"
                >
                  Digital Wedding Invitation India
                </Link>
              </li>
              <li>
                <Link href="/unique-gift-under-100" className="hover:text-rose-700">
                  Unique Gift Under ₹100
                </Link>
              </li>
            </ul>
          </div>

          {/* Trust & Legal */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#7A1830]">
              Company &amp; Trust
            </p>
            <ul className="mt-3 space-y-2 text-xs font-medium">
              <li>
                <Link href="/about" className="hover:text-rose-700">
                  About LoveLink
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-rose-700">
                  Contact Support
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-rose-700">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-rose-700">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-rose-700">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-[#E8DAD0] pt-6 text-center text-xs text-rose-950/55">
          Made with love in India • © {new Date().getFullYear()} LoveLink
        </div>
      </div>
    </footer>
  );
}
