import { Mail, MessageCircle, Phone } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Contact Us",
  description:
    "Get in touch with LoveLink support via phone (+91 95117 79317), WhatsApp, or email (aaradhya@usefeekit.com).",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "919511779317";

  return (
    <div className="flex min-h-screen flex-col bg-[#fff9fb]">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-sm sm:p-10">
          <h1 className="font-serif text-3xl font-bold text-rose-950">
            Contact LoveLink Support
          </h1>
          <p className="mt-2 text-sm text-rose-950/75">
            Need help with an order, custom link, edit access, or payment
            receipt? Reach out anytime—we respond quickly.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <a
              href="tel:+919511779317"
              className="flex items-center gap-3 rounded-2xl border border-rose-100 bg-rose-50/50 p-4 hover:bg-rose-50"
            >
              <Phone className="h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <p className="text-xs font-bold uppercase text-rose-500">
                  Phone
                </p>
                <p className="text-sm font-bold text-rose-950">
                  +91 95117 79317
                </p>
              </div>
            </a>

            <a
              href={`https://wa.me/${number}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 hover:bg-emerald-50"
            >
              <MessageCircle className="h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="text-xs font-bold uppercase text-emerald-600">
                  WhatsApp
                </p>
                <p className="text-sm font-bold text-rose-950">
                  +91 95117 79317
                </p>
              </div>
            </a>

            <a
              href="mailto:aaradhya@usefeekit.com"
              className="flex items-center gap-3 rounded-2xl border border-purple-100 bg-purple-50/50 p-4 hover:bg-purple-50"
            >
              <Mail className="h-5 w-5 shrink-0 text-purple-600" />
              <div>
                <p className="text-xs font-bold uppercase text-purple-600">
                  Email
                </p>
                <p className="text-sm font-bold text-rose-950">
                  aaradhya@usefeekit.com
                </p>
              </div>
            </a>
          </div>

          <div className="mt-6 rounded-2xl border border-rose-100 bg-rose-50/30 p-5 text-xs leading-relaxed text-rose-950/75">
            <p className="font-bold text-rose-950">Support Hours &amp; Details</p>
            <p className="mt-1">
              Operating Hours: Monday – Sunday, 10:00 AM to 9:00 PM IST.
            </p>
            <p className="mt-1">
              Platform: LoveLink (`https://www.lovelink.in`), India.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
