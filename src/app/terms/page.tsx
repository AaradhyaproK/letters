import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Terms & Conditions",
  description:
    "Terms and conditions for creating, purchasing, and sharing personalized websites on LoveLink.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0]">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-xl shadow-[#4E1818]/5 sm:p-10">
          <h1 className="font-serif text-3xl font-bold text-[#2A1118]">
            Terms &amp; Conditions
          </h1>
          <p className="mt-2 text-xs text-[#2A1118]/55">
            Effective Date: December 2026 • Platform: LoveLink (lovelink.in)
          </p>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-[#2A1118]/80">
            <section>
              <h2 className="font-serif text-lg font-bold text-rose-950">
                1. Service Overview
              </h2>
              <p className="mt-1.5">
                LoveLink (https://www.lovelink.in) is an online digital
                gifting platform that allows users to create personalized,
                shareable webpages using our interactive templates, uploaded
                photos, optional voice notes, and romantic themes.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-rose-950">
                2. Pricing &amp; Payments
              </h2>
              <p className="mt-1.5">
                All prices are listed in Indian Rupees (INR). Personal keepsake
                templates start at ₹49 (and Royal Wedding Invite at ₹199),
                including 1-year hosting and up to 5 photos, with optional
                add-ons of ₹10 each for a Custom URL, Secret Password Lock, and
                every additional 5 photos (up to 20 photos). Payments are
                processed securely via Razorpay.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-rose-950">
                3. User Content &amp; Acceptable Use
              </h2>
              <p className="mt-1.5">
                You are solely responsible for the text, photos, and voice
                recordings you upload. You confirm that you own or have
                permission to share all uploaded content, and that your content
                does not contain illegal, abusive, defamatory, sexually
                explicit, or copyrighted third-party material. LoveLink reserves
                the right to remove any page that violates these rules without
                notice.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-rose-950">
                4. Hosting Duration, Renewal &amp; Expiry Deletion
              </h2>
              <p className="mt-1.5">
                Every purchased LoveLink page includes active hosting for{" "}
                <strong>1 full year (365 days)</strong> from the date of
                creation. Before your 1-year term expires, we will notify you at
                your registered email address. If you wish to preserve your
                website, photos, and voice note beyond 1 year, you may renew
                hosting for <strong>₹29/year</strong>. If not renewed after our
                reminder notice, the link and all associated photos, voice
                notes, and text data will be permanently deleted and cannot be
                recovered. You may also edit or permanently delete your page
                anytime before expiry via{" "}
                <a
                  href="/manage"
                  className="font-semibold text-rose-600 underline"
                >
                  /manage
                </a>
                .
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-rose-950">
                5. Governing Law &amp; Contact
              </h2>
              <p className="mt-1.5">
                These terms are governed by the laws of India. For questions or
                disputes, contact us at{" "}
                <a
                  href="mailto:aaradhya@usefeekit.com"
                  className="font-semibold text-rose-600 underline"
                >
                  aaradhya@usefeekit.com
                </a>{" "}
                or call/WhatsApp{" "}
                <a
                  href="tel:+919511779317"
                  className="font-semibold text-rose-600 underline"
                >
                  +91 95117 79317
                </a>
                .
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
