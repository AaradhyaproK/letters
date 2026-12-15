"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  Heart,
  Loader2,
  Plus,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { CoupleQuizTemplate } from "@/components/surprise/templates/CoupleQuizTemplate";
import { MAX_QUIZ_QUESTIONS, calculateOrderPricing } from "@/lib/pricing";
import { READYMADE_QUIZ_QUESTIONS } from "@/lib/quiz-presets";
import { sanitizeCustomSlug } from "@/lib/slug";
import { QuizQuestion, WebsiteData } from "@/types/website";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (res: { error?: { description?: string } }) => void) => void;
    };
  }
}

export function QuizCreator() {
  const [senderName, setSenderName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [howWeMet, setHowWeMet] = useState(
    "We met when we least expected it, and somehow every silly little moment became my favourite memory."
  );

  // Start with 5 readymade questions; user can add up to 20 max
  const [questions, setQuestions] = useState<QuizQuestion[]>(() =>
    READYMADE_QUIZ_QUESTIONS.slice(0, 5).map((q) => ({ ...q, options: [...q.options] }))
  );

  // Optional add-ons & coupon
  const [useCustomSlug, setUseCustomSlug] = useState(false);
  const [customSlugInput, setCustomSlugInput] = useState("");
  const [password, setPassword] = useState("");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    label: string;
    discountAmount: number;
    finalTotal: number;
  } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  const [isPaying, setIsPaying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);
  const [editToken, setEditToken] = useState<string | null>(null);
  const [emailSent, setEmailSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const previewDialogRef = useRef<HTMLDialogElement | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const cleanCustomSlug = sanitizeCustomSlug(customSlugInput);
  const hasValidCustomSlug = useCustomSlug && cleanCustomSlug.length >= 3;
  const hasPassword = Boolean(password.trim());

  const pricing = calculateOrderPricing({
    template: "quiz",
    hasCustomSlug: hasValidCustomSlug,
    hasPassword,
    photoCount: 0,
  });

  const finalTotal = appliedCoupon
    ? Math.max(0, pricing.total - appliedCoupon.discountAmount)
    : pricing.total;

  useEffect(() => {
    if (!appliedCoupon) return;
    let active = true;
    fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: appliedCoupon.code,
        template: "quiz",
        hasCustomSlug: hasValidCustomSlug,
        hasPassword,
        photoCount: 0,
      }),
    })
      .then((r) => r.json())
      .then((data) => {
        if (!active) return;
        if (!data.valid) {
          setAppliedCoupon(null);
          setCouponError(data.error || "Coupon is no longer valid.");
        } else {
          setAppliedCoupon({
            code: data.code,
            label: data.label,
            discountAmount: Number(data.discountAmount) || 0,
            finalTotal: Number(data.finalTotal) ?? pricing.total,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pricing.total]);

  const handleTogglePreset = (preset: QuizQuestion) => {
    const exists = questions.some((q) => q.id === preset.id);
    if (exists) {
      if (questions.length <= 1) return;
      setQuestions((prev) => prev.filter((q) => q.id !== preset.id));
    } else {
      if (questions.length >= MAX_QUIZ_QUESTIONS) {
        setError(`Maximum ${MAX_QUIZ_QUESTIONS} questions allowed.`);
        return;
      }
      setError(null);
      setQuestions((prev) => [
        ...prev,
        { ...preset, options: [...preset.options] },
      ]);
    }
  };

  const handleAddCustomQuestion = () => {
    if (questions.length >= MAX_QUIZ_QUESTIONS) {
      setError(`Maximum ${MAX_QUIZ_QUESTIONS} questions allowed.`);
      return;
    }
    setError(null);
    setQuestions((prev) => [
      ...prev,
      {
        id: `custom_${Date.now()}`,
        question: "What is my favourite thing about us?",
        options: ["Late-night talks", "Our inside jokes", "Long drives", "Everything!"],
        correctIndex: 3,
        reaction: "You know me too well!",
      },
    ]);
  };

  const updateQuestionField = (
    idx: number,
    patch: Partial<QuizQuestion>
  ) => {
    setQuestions((prev) =>
      prev.map((q, i) => (i === idx ? { ...q, ...patch } : q))
    );
  };

  const updateOptionText = (qIdx: number, oIdx: number, value: string) => {
    setQuestions((prev) =>
      prev.map((q, i) => {
        if (i !== qIdx) return q;
        const nextOpts = [...q.options];
        nextOpts[oIdx] = value;
        return { ...q, options: nextOpts };
      })
    );
  };

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) return;
    setCouponLoading(true);
    setCouponError(null);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          template: "quiz",
          hasCustomSlug: hasValidCustomSlug,
          hasPassword,
          photoCount: 0,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.valid) {
        setAppliedCoupon(null);
        setCouponError(data.error || "Invalid coupon code.");
        return;
      }
      setAppliedCoupon({
        code: data.code,
        label: data.label,
        discountAmount: Number(data.discountAmount) || 0,
        finalTotal: Number(data.finalTotal) ?? pricing.total,
      });
    } catch {
      setCouponError("Could not validate coupon.");
    } finally {
      setCouponLoading(false);
    }
  };

  const finalizeQuiz = async (paymentPayload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    mockMode: boolean;
    freeOrder?: boolean;
  }) => {
    const res = await fetch("/api/razorpay/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...paymentPayload,
        couponCode: appliedCoupon?.code || undefined,
        freeOrder: Boolean(paymentPayload.freeOrder),
        websiteInput: {
          template: "quiz",
          plan: "basic",
          names: {
            sender: senderName.trim(),
            partner: partnerName.trim(),
          },
          message: howWeMet.trim(),
          specialDate: new Date().toISOString().slice(0, 10),
          photos: [],
          password: password.trim() || null,
          customSlug: hasValidCustomSlug ? cleanCustomSlug : "",
          email: ownerEmail.trim(),
          ownerEmail: ownerEmail.trim(),
          extraData: {
            howWeMet: howWeMet.trim(),
            quizQuestions: questions.slice(0, MAX_QUIZ_QUESTIONS),
          },
        },
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Could not create your Couple Quiz.");
    }

    if (data.website) {
      try {
        localStorage.setItem(
          `lovelink_site_${data.slug}`,
          JSON.stringify(data.website)
        );
      } catch {
        // ignore
      }
    }

    setCreatedSlug(data.slug);
    setEditToken(data.editToken || null);
    setEmailSent(Boolean(data.emailSent));
  };

  const handleCheckout = async () => {
    if (!senderName.trim() || !partnerName.trim()) {
      setError("Please enter both your name and your partner's name.");
      return;
    }
    if (!ownerEmail.trim() || !ownerEmail.includes("@")) {
      setError("Please enter a valid email address for your link & receipt.");
      return;
    }
    if (questions.length === 0) {
      setError("Please add at least 1 question.");
      return;
    }

    setError(null);
    setIsPaying(true);

    try {
      const orderRes = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template: "quiz",
          customSlug: hasValidCustomSlug ? cleanCustomSlug : "",
          hasPassword,
          photoCount: 0,
          couponCode: appliedCoupon?.code || undefined,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || "Failed to create order.");
      }

      if (orderData.freeOrder || orderData.mockMode) {
        await finalizeQuiz({
          razorpay_order_id: orderData.orderId,
          razorpay_payment_id: orderData.freeOrder
            ? `pay_free_${Date.now()}`
            : `pay_test_${Date.now()}`,
          razorpay_signature: orderData.freeOrder
            ? "free_coupon_signature"
            : "test_signature",
          mockMode: Boolean(orderData.mockMode),
          freeOrder: Boolean(orderData.freeOrder),
        });
        setIsPaying(false);
        return;
      }

      if (!window.Razorpay) {
        throw new Error("Razorpay is loading. Please try again in a second.");
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "LoveLink Couple Quiz",
        description: `How Well Do You Know Me? (${questions.length} Qs)`,
        order_id: orderData.orderId,
        prefill: {
          name: senderName.trim(),
          email: ownerEmail.trim(),
        },
        theme: { color: "#7A1830" },
        modal: {
          ondismiss: () => setIsPaying(false),
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await finalizeQuiz({ ...response, mockMode: false });
          } catch (err) {
            setError(
              err instanceof Error ? err.message : "Payment verification failed."
            );
          } finally {
            setIsPaying(false);
          }
        },
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
      setIsPaying(false);
    }
  };

  const previewWebsite: WebsiteData = {
    slug: "preview-quiz",
    template: "quiz",
    names: {
      sender: senderName.trim() || "Aarav",
      partner: partnerName.trim() || "Ananya",
    },
    message: howWeMet.trim(),
    specialDate: new Date().toISOString().slice(0, 10),
    photos: [],
    music: "none",
    password: null,
    createdAt: new Date().toISOString(),
    views: 1,
    isPremium: false,
    plan: "basic",
    amount: finalTotal,
    paymentId: "preview",
    orderId: "preview",
    paymentStatus: "paid",
    extraData: {
      howWeMet: howWeMet.trim(),
      quizQuestions: questions,
    },
  };

  if (createdSlug) {
    const liveUrl = `${window.location.origin}/s/${createdSlug}`;
    const editUrl = editToken
      ? `${window.location.origin}/manage?slug=${encodeURIComponent(
          createdSlug
        )}&token=${encodeURIComponent(editToken)}`
      : `${window.location.origin}/manage`;

    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-[#E6D5C8] bg-white p-7 text-center shadow-xl sm:p-10">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <Check className="h-7 w-7" />
        </div>
        <h2 className="mt-4 font-serif text-3xl font-bold text-[#2A1118]">
          Your Couple Quiz is Live! 💖
        </h2>
        <p className="mt-2 text-sm text-[#2A1118]/75">
          Send this link to <strong>{partnerName}</strong> and see what score
          they get!
        </p>

        {emailSent && (
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-4 py-1.5 text-xs font-semibold text-emerald-700">
            <Check className="h-3.5 w-3.5" />
            Link &amp; receipt emailed to {ownerEmail}
          </div>
        )}

        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50/50 p-4">
          <p className="break-all font-mono text-xs font-bold text-[#7A1830]">
            {liveUrl}
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(liveUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFCFC3] bg-white px-4 py-2 text-xs font-bold text-[#4E1818]"
            >
              <Copy className="h-3.5 w-3.5" />
              {copied ? "Copied!" : "Copy Quiz Link"}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Hey ${partnerName}! I made a special Couple Quiz for us ❤️ Play it here: ${liveUrl}`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
            >
              Send on WhatsApp
            </a>
            <Link
              href={`/s/${createdSlug}`}
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-romantic px-5 py-2 text-xs font-bold text-white shadow-md"
            >
              Open Quiz
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <p className="mt-5 text-xs text-[#2A1118]/60">
          Private edit link:{" "}
          <Link href={editUrl} className="font-semibold text-[#7A1830] underline">
            Manage / Edit Quiz
          </Link>
        </p>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="lazyOnload"
      />

      <div className="mx-auto max-w-4xl space-y-6">
        {error && (
          <div
            role="alert"
            className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700"
          >
            {error}
          </div>
        )}

        {/* 1. Names & Story Card */}
        <section className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
            1. Couple Details &amp; &ldquo;How You Know Each Other&rdquo; Card
          </h2>
          <p className="mt-1 text-xs text-[#2A1118]/65">
            This story appears on the cute final Score Card your partner can download &amp; share.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2A1118]">
                Your Name *
              </label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="e.g. Aarav"
                className="min-h-[44px] w-full rounded-xl border border-[#DFCFC3] px-3.5 text-sm outline-none focus:border-[#7A1830]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2A1118]">
                Partner&apos;s Name *
              </label>
              <input
                type="text"
                value={partnerName}
                onChange={(e) => setPartnerName(e.target.value)}
                placeholder="e.g. Ananya"
                className="min-h-[44px] w-full rounded-xl border border-[#DFCFC3] px-3.5 text-sm outline-none focus:border-[#7A1830]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2A1118]">
                Your Email (For Link &amp; Receipt) *
              </label>
              <input
                type="email"
                value={ownerEmail}
                onChange={(e) => setOwnerEmail(e.target.value)}
                placeholder="you@example.com"
                className="min-h-[44px] w-full rounded-xl border border-[#DFCFC3] px-3.5 text-sm outline-none focus:border-[#7A1830]"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1 block text-xs font-bold text-[#2A1118]">
              How You Know Each Other (Shown on Final Couple Card)
            </label>
            <textarea
              rows={2}
              value={howWeMet}
              onChange={(e) => setHowWeMet(e.target.value)}
              placeholder="e.g. Met over cutting chai in college, best friends ever since..."
              className="w-full rounded-xl border border-[#DFCFC3] p-3 text-sm outline-none focus:border-[#7A1830]"
            />
          </div>
        </section>

        {/* 2. Readymade Question Bank + Custom Editor (Max 20) */}
        <section className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
                2. Pick or Customise Questions ({questions.length} /{" "}
                {MAX_QUIZ_QUESTIONS} Max)
              </h2>
              <p className="mt-1 text-xs text-[#2A1118]/65">
                Tap readymade questions below to add/remove, or edit any question &amp; correct answer.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddCustomQuestion}
              disabled={questions.length >= MAX_QUIZ_QUESTIONS}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#7A1830] bg-[#FAF6F0] px-4 py-2 text-xs font-bold text-[#7A1830] hover:bg-[#F1E6DB] disabled:opacity-45"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Custom Question
            </button>
          </div>

          {/* Readymade Quick Bank */}
          <div className="mt-4 rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0]/70 p-4">
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wider text-[#8A5A2B]">
              20 Readymade Viral Couple Questions (Click to Add / Remove)
            </p>
            <div className="flex flex-wrap gap-2">
              {READYMADE_QUIZ_QUESTIONS.map((preset) => {
                const active = questions.some((q) => q.id === preset.id);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleTogglePreset(preset)}
                    className={`rounded-full px-3 py-1.5 text-left text-xs font-semibold transition ${
                      active
                        ? "bg-[#7A1830] text-white"
                        : "border border-[#DFCFC3] bg-white text-[#2A1118]/80 hover:border-[#7A1830]"
                    }`}
                  >
                    {active ? "✓ " : "+ "}
                    {preset.question}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Questions Editor */}
          <div className="mt-6 space-y-4">
            {questions.map((q, qIdx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-[#E8DAD0] bg-[#FFFDF9] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#7A1830]">
                    Question {qIdx + 1}
                  </span>
                  {questions.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setQuestions((prev) => prev.filter((_, i) => i !== qIdx))
                      }
                      className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  )}
                </div>

                <input
                  type="text"
                  value={q.question}
                  onChange={(e) =>
                    updateQuestionField(qIdx, { question: e.target.value })
                  }
                  className="mt-2 min-h-[42px] w-full rounded-xl border border-[#DFCFC3] bg-white px-3.5 text-sm font-semibold text-[#2A1118] outline-none focus:border-[#7A1830]"
                />

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oIdx) => {
                    const isRight = q.correctIndex === oIdx;
                    return (
                      <div
                        key={oIdx}
                        className={`flex items-center gap-2 rounded-xl border px-2.5 py-1.5 ${
                          isRight
                            ? "border-emerald-400 bg-emerald-50/70"
                            : "border-[#E5D6CA] bg-white"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            updateQuestionField(qIdx, { correctIndex: oIdx })
                          }
                          title="Mark as right answer"
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                            isRight
                              ? "bg-emerald-600 text-white"
                              : "border border-[#DFCFC3] text-[#2A1118]/50 hover:border-emerald-500"
                          }`}
                        >
                          {isRight ? "✓" : oIdx + 1}
                        </button>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) =>
                            updateOptionText(qIdx, oIdx, e.target.value)
                          }
                          className="w-full bg-transparent text-xs font-medium text-[#2A1118] outline-none"
                        />
                      </div>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={q.reaction || ""}
                  onChange={(e) =>
                    updateQuestionField(qIdx, { reaction: e.target.value })
                  }
                  placeholder="Cute reaction note after answering (optional)"
                  className="mt-2.5 w-full rounded-xl border border-[#EDE0D6] bg-white px-3 py-2 text-xs text-[#2A1118]/80 outline-none focus:border-[#7A1830]"
                />
              </div>
            ))}
          </div>
        </section>

        {/* 3. Checkout (₹9) */}
        <section className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
            3. Launch Your Couple Quiz — Only ₹9
          </h2>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0]/60 p-4">
              <input
                type="checkbox"
                checked={useCustomSlug}
                onChange={(e) => setUseCustomSlug(e.target.checked)}
                className="mt-1 h-4 w-4 accent-[#7A1830]"
              />
              <div className="w-full">
                <p className="text-xs font-bold text-[#2A1118]">
                  Custom /s/ Link (+₹10 optional)
                </p>
                {useCustomSlug && (
                  <input
                    type="text"
                    value={customSlugInput}
                    onChange={(e) => setCustomSlugInput(e.target.value)}
                    placeholder="e.g. aarav-ananya-quiz"
                    className="mt-2 w-full rounded-lg border border-[#DFCFC3] bg-white px-2.5 py-1.5 text-xs outline-none"
                  />
                )}
              </div>
            </label>

            <div className="rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0]/60 p-4">
              <label className="block text-xs font-bold text-[#2A1118]">
                Secret Password Lock (+₹10 optional)
              </label>
              <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank for instant play"
                className="mt-2 w-full rounded-lg border border-[#DFCFC3] bg-white px-2.5 py-1.5 text-xs outline-none"
              />
            </div>
          </div>

          {/* Coupon */}
          <div className="mt-4 rounded-2xl border border-rose-100 bg-rose-50/30 p-4">
            <div className="flex items-center gap-2">
              <Tag className="h-4 w-4 text-rose-500" />
              <span className="text-xs font-bold text-[#2A1118]">
                Have a Coupon Code?
              </span>
            </div>
            <div className="mt-2 flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                disabled={Boolean(appliedCoupon)}
                placeholder="Enter coupon code"
                className="w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold uppercase tracking-wider outline-none"
              />
              {appliedCoupon ? (
                <button
                  type="button"
                  onClick={() => {
                    setAppliedCoupon(null);
                    setCouponInput("");
                    setCouponError(null);
                  }}
                  className="rounded-xl border border-rose-200 bg-white px-4 py-2 text-xs font-bold text-rose-700"
                >
                  Remove
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  disabled={couponLoading || !couponInput.trim()}
                  className="rounded-xl bg-[#2A1118] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
                >
                  {couponLoading ? "..." : "Apply"}
                </button>
              )}
            </div>
            {couponError && (
              <p className="mt-1.5 text-xs font-medium text-red-600">
                {couponError}
              </p>
            )}
            {appliedCoupon && (
              <p className="mt-1.5 text-xs font-semibold text-emerald-700">
                {appliedCoupon.code} applied (−₹{appliedCoupon.discountAmount})
              </p>
            )}
          </div>

          {/* Summary & Buttons */}
          <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[#EDE0D6] pt-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs text-[#2A1118]/65">
                {questions.length} Questions • 9:16 Shareable Couple Score Card included
              </p>
              <p className="text-2xl font-extrabold text-[#2A1118]">
                Total: ₹{finalTotal}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setShowPreview(true);
                  previewDialogRef.current?.showModal();
                }}
                className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-[#DFCFC3] bg-[#FAF6F0] px-5 py-2.5 text-sm font-bold text-[#4E1818] hover:bg-[#F1E6DB]"
              >
                <Eye className="h-4 w-4" />
                Preview Quiz
              </button>
              <button
                type="button"
                disabled={isPaying}
                onClick={handleCheckout}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-romantic px-7 py-2.5 text-sm font-bold text-[#FAF6F0] shadow-lg transition-transform hover:scale-[1.02] disabled:opacity-60"
              >
                {isPaying ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4" />
                )}
                {finalTotal === 0
                  ? "Create Free (₹0)"
                  : `Pay ₹${finalTotal} & Create Quiz`}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Live Preview Modal */}
      <dialog
        ref={previewDialogRef}
        onClose={() => setShowPreview(false)}
        className="m-auto h-[90vh] w-[94vw] max-w-2xl overflow-hidden rounded-3xl border border-[#E8DAD0] bg-[#FAF6F0] p-0 shadow-2xl backdrop:bg-black/60"
      >
        <div className="flex items-center justify-between border-b border-[#E8DAD0] bg-white px-5 py-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#7A1830]">
            <Heart className="h-3.5 w-3.5 fill-[#7A1830]" />
            Live Couple Quiz Preview
          </span>
          <button
            type="button"
            onClick={() => {
              previewDialogRef.current?.close();
              setShowPreview(false);
            }}
            className="inline-flex items-center gap-1 rounded-full border border-[#DFCFC3] px-3 py-1 text-xs font-bold text-[#4E1818]"
          >
            <X className="h-3.5 w-3.5" />
            Close
          </button>
        </div>
        <div className="h-[calc(90vh-49px)] overflow-y-auto">
          {showPreview && (
            <CoupleQuizTemplate website={previewWebsite} previewMode />
          )}
        </div>
      </dialog>
    </>
  );
}
