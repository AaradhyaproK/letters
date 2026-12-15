import type { Metadata } from "next";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Breadcrumbs } from "@/components/Breadcrumbs";

const TITLE = "Contact Support | LoveLink";
const DESCRIPTION =
  "Get in touch with LoveLink support via phone (+91 95117 79317), WhatsApp, or email (aaradhya@usefeekit.com).";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "https://www.lovelink.in/contact" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "https://www.lovelink.in/contact",
    type: "website",
    siteName: "LoveLink",
    locale: "en_IN",
    images: [{ url: "/images/og-cover.webp", width: 1200, height: 630, alt: "Contact LoveLink" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: ["/images/og-cover.webp"],
  },
};

export default function ContactPage() {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919511779317";

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0]">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "Contact", href: "/contact" },
          ]}
        />
        <div className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-xl shadow-[#4E1818]/5 sm:p-10">
          <h1 className="font-serif text-3xl font-bold text-[#2A1118]">
            Contact LoveLink Support
          </h1>
          <p className="mt-2 text-sm text-[#2A1118]/75">
            Need help with an order, custom link, edit access, or payment
            receipt? Reach out anytime — we respond quickly.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <a
              href="tel:+919511779317"
              className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#E8DAD0] bg-[#FAF6F0] p-4 transition-colors hover:border-[#C9A89D] hover:bg-[#F5EFE6]"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4E1818]/10 text-[#7A1830]">
                <Phone className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A1830]">
                  Phone
                </p>
                <p className="truncate text-sm font-bold text-[#2A1118]">
                  +91 95117 79317
                </p>
              </div>
            </a>

            <a
              href={`https://wa.me/${number}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-w-0 items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 transition-colors hover:bg-emerald-50"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-700">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  WhatsApp
                </p>
                <p className="truncate text-sm font-bold text-[#2A1118]">
                  +91 95117 79317
                </p>
              </div>
            </a>

            <a
              href="mailto:aaradhya@usefeekit.com"
              className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#E8DAD0] bg-[#FAF6F0] p-4 transition-colors hover:border-[#C9A89D] hover:bg-[#F5EFE6] sm:col-span-2 lg:col-span-1"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#4E1818]/10 text-[#7A1830]">
                <Mail className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A1830]">
                  Email
                </p>
                <p className="break-all text-sm font-bold text-[#2A1118]">
                  aaradhya@usefeekit.com
                </p>
              </div>
            </a>
          </div>

          <div className="mt-6 rounded-2xl border border-[#E8DAD0] bg-[#FAF6F0]/70 p-5 text-xs leading-relaxed text-[#2A1118]/75">
            <p className="font-bold text-[#2A1118]">
              Support Hours &amp; Details
            </p>
            <p className="mt-1">
              Operating Hours: Monday – Sunday, 10:00 AM to 9:00 PM IST.
            </p>
            <p className="mt-1">
              Platform: LoveLink (https://www.lovelink.in), India.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
