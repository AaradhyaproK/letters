import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#E8DAD0] bg-[#F5EFE6]/80 py-10 text-sm text-[#2A1118]/75">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6">
        <div className="flex items-center gap-2 font-serif text-lg font-bold text-[#2A1118]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/images/logo.png"
            alt="LoveLink logo"
            width={32}
            height={32}
            className="h-8 w-8 object-contain"
          />
          <span>LoveLink</span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-6">
          <Link href="/templates" className="hover:text-rose-600">
            Templates
          </Link>
          <Link href="/create" className="hover:text-rose-600">
            Create Gift
          </Link>
          <Link href="/#pricing" className="hover:text-rose-600">
            Pricing
          </Link>
          <Link href="/manage" className="hover:text-rose-600">
            Edit / Delete Link
          </Link>
          <Link href="/privacy" className="hover:text-rose-600">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-rose-600">
            Terms
          </Link>
          <Link href="/refund-policy" className="hover:text-rose-600">
            Refund Policy
          </Link>
          <Link href="/contact" className="hover:text-rose-600">
            Contact
          </Link>
        </div>

        <p className="text-xs text-rose-950/50">
          Made with love in India • © {new Date().getFullYear()} LoveLink
        </p>
      </div>
    </footer>
  );
}
