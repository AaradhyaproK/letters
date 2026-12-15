import type { Metadata } from "next";
import Link from "next/link";
import { Lock, Mail, ShieldCheck, Sparkles, Trash2 } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { Breadcrumbs } from "@/components/Breadcrumbs";

const TITLE = "About LoveLink — Our Story & Privacy Promise | LoveLink";
const DESCRIPTION =
  "Learn about LoveLink, how we turn your heartfelt letters, photos, and 60-second voice notes into private keepsake websites, and our strict privacy promise.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://www.lovelink.in/about" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://www.lovelink.in/about",
    type: "website",
    siteName: "LoveLink",
    locale: "en_IN",
    images: [{ url: "/images/og-cover.webp", width: 1200, height: 630, alt: "About LoveLink" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/images/og-cover.webp"],
  },
};

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0]">
      <Navbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "About", href: "/about" },
          ]}
        />

        <article className="rounded-3xl border border-[#E8DAD0] bg-white p-7 shadow-xl shadow-[#4E1818]/5 sm:p-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#DFCFC3] bg-[#FAF6F0] px-3.5 py-1 text-xs font-semibold text-[#5E1423]">
            <Sparkles className="h-3.5 w-3.5 text-[#7A1830]" />
            About LoveLink
          </div>

          <h1 className="mt-4 font-serif text-3xl font-bold text-[#2A1118] sm:text-4xl">
            Say It Better Than Words Alone
          </h1>

          <p className="mt-4 text-sm leading-relaxed text-[#2A1118]/80 sm:text-base">
            LoveLink was built around a simple idea: the moments that matter
            most deserve something deeper than a hurried chat message. Whether
            you are proposing, celebrating a birthday or anniversary, or
            inviting family to a wedding, LoveLink turns your favourite photos,
            your personal letter, and a 60-second voice note into a private
            keepsake website with downloadable PNG QR cards — starting at ₹49
            with zero subscriptions.
          </p>

          {/* Privacy Promise */}
          <section className="mt-8 rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0]/70 p-6">
            <h2 className="flex items-center gap-2 font-serif text-2xl font-bold text-[#4E1818]">
              <ShieldCheck className="h-6 w-6 text-[#7A1830]" />
              Our Privacy Promise
            </h2>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-[#2A1118]/80">
              <li className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#7A1830]" />
                <span>
                  <strong>Private by Default:</strong> Every customer keepsake
                  page at <code>/s/&lt;slug&gt;</code> is marked{" "}
                  <code>noindex, nofollow</code> so search engines never index
                  your private letters or photographs.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#7A1830]" />
                <span>
                  <strong>Optional Passcode Protection:</strong> Add the ₹10
                  Secret Password Lock if you want only your partner to unlock
                  the experience.
                </span>
              </li>
              <li className="flex items-start gap-2.5">
                <Trash2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7A1830]" />
                <span>
                  <strong>Delete Anytime:</strong> You can edit your content or
                  permanently delete your page and uploaded media anytime from{" "}
                  <Link href="/manage" className="font-semibold text-[#7A1830] underline">
                    /manage
                  </Link>
                  .
                </span>
              </li>
            </ul>
          </section>

          {/* Entity & Contact Placeholders */}
          <section className="mt-8 rounded-2xl border border-amber-200 bg-amber-50/50 p-6">
            <h2 className="font-serif text-xl font-bold text-[#4E1818]">
              Business &amp; Support Details
            </h2>
            <dl className="mt-4 space-y-2.5 text-sm text-[#2A1118]/80">
              <div>
                <dt className="font-bold text-[#4E1818]">Brand Name</dt>
                <dd>LoveLink</dd>
              </div>
              <div>
                <dt className="font-bold text-[#4E1818]">Founder</dt>
                <dd>Aaradhya Pathak</dd>
              </div>
              <div>
                <dt className="font-bold text-[#4E1818]">Location</dt>
                <dd>Nashik, Maharashtra, India</dd>
              </div>
              <div>
                <dt className="font-bold text-[#4E1818]">Support Contact</dt>
                <dd className="flex flex-wrap items-center gap-3">
                  <a
                    href="tel:+919511779317"
                    className="font-semibold text-[#7A1830] hover:underline"
                  >
                    +91 95117 79317
                  </a>
                  <span>•</span>
                  <a
                    href="mailto:aaradhya@usefeekit.com"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#7A1830] hover:underline"
                  >
                    <Mail className="h-4 w-4" />
                    aaradhya@usefeekit.com
                  </a>
                  <span>•</span>
                  <Link href="/contact" className="font-semibold text-[#7A1830] underline">
                    Contact Page
                  </Link>
                </dd>
              </div>
            </dl>
          </section>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/templates"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[#DFCFC3] bg-[#FAF6F0] px-5 py-2 text-sm font-bold text-[#4E1818] hover:bg-[#F1E6DB]"
            >
              Browse All 6 Templates
            </Link>
            <Link
              href="/create"
              className="inline-flex min-h-[44px] items-center rounded-full bg-gradient-romantic px-6 py-2 text-sm font-bold text-[#FAF6F0]"
            >
              Create Your LoveLink
            </Link>
          </div>
        </article>
      </main>

      <Footer />
      <FloatingWhatsApp />
    </div>
  );
}
