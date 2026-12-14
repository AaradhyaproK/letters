import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata = {
  title: "Refund & Cancellation Policy",
  description:
    "Detailed refund, cancellation, and digital delivery policy for LoveLink.",
  alternates: { canonical: "/refund-policy" },
};

export default function RefundPolicyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF6F0]">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <div className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-xl shadow-[#4E1818]/5 sm:p-10">
          <h1 className="font-serif text-3xl font-bold text-[#2A1118]">
            Refund &amp; Cancellation Policy
          </h1>
          <p className="mt-2 text-xs text-[#2A1118]/55">
            Effective Date: December 2026 • Platform: LoveLink (lovelink.in)
          </p>

          <div className="mt-6 space-y-6 text-sm leading-relaxed text-[#2A1118]/80">
            <section>
              <h2 className="font-serif text-lg font-bold text-rose-950">
                1. Instant Digital Delivery
              </h2>
              <p className="mt-1.5">
                LoveLink provides instant digital personalized websites that are
                generated and hosted immediately upon successful payment.
                Because the digital product is delivered instantaneously,
                completed orders cannot be cancelled once your custom link is
                created.
              </p>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-rose-950">
                2. Non-Refundable Policy &amp; Exceptions
              </h2>
              <p className="mt-1.5">
                Payments are generally non-refundable once the personalized
                LoveLink URL is generated. However, you are eligible for a full
                refund if:
              </p>
              <ul className="mt-1.5 list-disc space-y-1 pl-5">
                <li>
                  Your account was debited twice for the same order (duplicate
                  payment).
                </li>
                <li>
                  Your payment succeeded, but due to a verified technical error,
                  no webpage link was generated and our support team cannot
                  resolve it within 24 hours.
                </li>
              </ul>
            </section>

            <section>
              <h2 className="font-serif text-lg font-bold text-rose-950">
                3. Free Edits Instead of Cancellation
              </h2>
              <p className="mt-1.5">
                If you made a typo in names, dates, messages, or want to change
                photos or templates after paying, you can edit everything for
                free using your Private Edit Link or by visiting{" "}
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
                4. Refund Timeline &amp; How to Request
              </h2>
              <p className="mt-1.5">
                To request a refund for an eligible issue, please contact us
                within <strong>48 hours</strong> of the transaction with your
                Razorpay Payment ID and registered email:
                <br />
                <strong>Phone / WhatsApp:</strong>{" "}
                <a
                  href="tel:+919511779317"
                  className="font-semibold text-rose-600 underline"
                >
                  +91 95117 79317
                </a>
                <br />
                <strong>Email:</strong>{" "}
                <a
                  href="mailto:aaradhya@usefeekit.com"
                  className="font-semibold text-rose-600 underline"
                >
                  aaradhya@usefeekit.com
                </a>
                <br />
                Approved refunds are credited back to your original payment
                method (UPI, Card, or Bank Account) within{" "}
                <strong>5–7 business days</strong>.
              </p>
            </section>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
