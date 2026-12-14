import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Privacy Policy",
  description:
    "Detailed privacy policy explaining how LoveLink collects, stores, and protects your photos, messages, and email.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0]">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-xl shadow-[#4E1818]/5 sm:p-10">
          <h1 className="font-serif text-3xl font-bold text-[#2A1118]">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-[#2A1118]/55">
            Effective Date: December 2026 • Platform: LoveLink (lovelink.in)
          </p>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-[#2A1118]/80">
            <section>
              <h2 className="font-serif text-lg font-bold text-rose-950">
                1. Information We Collect
              </h2>
              <p className="mt-1.5">
                When you create a personalized LoveLink website, we collect only
                the information necessary to build and deliver your gift:
                your name, your partner&apos;s name, your email address, your
                custom message and milestone notes, special date, uploaded
                photos, optional recorded voice note, optional password lock, and
                payment verification IDs
                (Razorpay Order ID and Payment ID). We do not collect or store
                your card numbers, CVV, or UPI PINs—all payments are processed
                directly by Razorpay.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-rose-950">
                2. How We Use Your Information
              </h2>
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                <li>To generate and host your personalized `/s/...` webpage.</li>
                <li>
                  To email your live link, private edit link, and payment
                  receipt via Resend (aaradhya@usefeekit.com).
                </li>
                <li>
                  To let you edit or permanently delete your website and photos
                  at /manage.
                </li>
                <li>To provide customer support when you contact us.</li>
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-rose-950">
                3. Storage, Visibility &amp; Security
              </h2>
              <p className="mt-1.5">
                Uploaded photos and voice notes are stored on Cloudinary CDN
                over HTTPS, and website data is stored in Google Cloud
                Firestore. Customer gift pages (`/s/...`) are unlisted and marked
                `noindex` so they do not appear in Google search results. You
                may also enable a secret password lock during creation.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-rose-950">
                4. Data Retention, Renewal &amp; Permanent Deletion
              </h2>
              <p className="mt-1.5">
                Created websites—including all uploaded photos, recorded voice
                notes, messages, and milestone data—are hosted for{" "}
                <strong>1 full year (365 days)</strong> from the date of
                purchase.
              </p>
              <ul className="mt-2 list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Advance Notice Before Deletion:</strong> Before your
                  1-year hosting period ends, we will send a reminder email to
                  your registered email address (at least 7–15 days prior to
                  expiry) so you have time to save your keepsake cards or renew.
                </li>
                <li>
                  <strong>Optional Preservation (₹29/year):</strong> If you
                  would like to preserve your LoveLink website and all memories
                  beyond 1 year, you may extend hosting by paying a renewal fee
                  of <strong>₹29 per year</strong> via the link in our reminder
                  email or by contacting support.
                </li>
                <li>
                  <strong>Automatic Permanent Erasure:</strong> If not renewed
                  after the reminder period, your webpage, Firestore record,
                  uploaded photos, and voice note are permanently and
                  irreversibly deleted from our servers and Cloudinary CDN.
                </li>
                <li>
                  <strong>Delete Anytime:</strong> In accordance with the
                  Digital Personal Data Protection Act, 2023 (India), you can
                  edit or permanently delete your website and all media at any
                  time before expiry by visiting{" "}
                  <a
                    href="/manage"
                    className="font-semibold text-rose-600 underline"
                  >
                    /manage
                  </a>{" "}
                  with your registered email address.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-rose-950">
                5. Contact &amp; Grievance Support
              </h2>
              <p className="mt-1.5">
                For any privacy questions or data deletion requests, contact us:
                <br />
                <strong>Email:</strong>{" "}
                <a
                  href="mailto:aaradhya@usefeekit.com"
                  className="font-semibold text-rose-600 underline"
                >
                  aaradhya@usefeekit.com
                </a>
                <br />
                <strong>Phone / WhatsApp:</strong>{" "}
                <a
                  href="tel:+919511779317"
                  className="font-semibold text-rose-600 underline"
                >
                  +91 95117 79317
                </a>
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
