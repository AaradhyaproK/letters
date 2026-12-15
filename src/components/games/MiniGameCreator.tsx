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
  ImagePlus,
  Loader2,
  Plus,
  Sparkles,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import {
  convertImageToWebp,
  isCloudinaryConfigured,
  uploadToCloudinary,
} from "@/lib/cloudinary";
import { ScratchCouponsTemplate } from "@/components/surprise/templates/ScratchCouponsTemplate";
import { SpinWheelTemplate } from "@/components/surprise/templates/SpinWheelTemplate";
import { WhosMoreLikelyTemplate } from "@/components/surprise/templates/WhosMoreLikelyTemplate";
import { CoupleWrappedTemplate } from "@/components/surprise/templates/CoupleWrappedTemplate";
import {
  DEFAULT_WRAPPED_DATA,
  READYMADE_LIKELY_PROMPTS,
  READYMADE_SCRATCH_COUPONS,
  READYMADE_WHEEL_OPTIONS,
} from "@/lib/game-presets";
import { calculateOrderPricing } from "@/lib/pricing";
import { sanitizeCustomSlug } from "@/lib/slug";
import {
  LikelyPromptItem,
  ScratchCouponItem,
  WebsiteData,
  WheelOptionItem,
  WrappedData,
} from "@/types/website";

export function MiniGameCreator({
  mode,
}: {
  mode: "scratch" | "wheel" | "likely" | "wrapped";
}) {
  const [senderName, setSenderName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");
  const [introNote, setIntroNote] = useState(
    mode === "scratch"
      ? "Scratch any golden card below to unlock a real promise you can redeem whenever you want!"
      : mode === "wheel"
      ? "Can't decide what to do tonight? Spin our royal date wheel and claim your pass!"
      : mode === "likely"
      ? "Let's see if we agree on who does what in our relationship!"
      : "Every day with you feels like my favourite chapter."
  );

  const [coupons, setCoupons] = useState<ScratchCouponItem[]>(() =>
    READYMADE_SCRATCH_COUPONS.slice(0, 4).map((c) => ({ ...c }))
  );
  const [wheelOptions, setWheelOptions] = useState<WheelOptionItem[]>(() =>
    READYMADE_WHEEL_OPTIONS.map((w) => ({ ...w }))
  );
  const [likelyPrompts, setLikelyPrompts] = useState<LikelyPromptItem[]>(() =>
    READYMADE_LIKELY_PROMPTS.slice(0, 5).map((p) => ({ ...p }))
  );
  const [wrappedData, setWrappedData] = useState<WrappedData>(() => ({
    ...DEFAULT_WRAPPED_DATA,
    topMemories: [...DEFAULT_WRAPPED_DATA.topMemories],
    extraSlides: [],
  }));
  const pendingCoverFileRef = useRef<File | null>(null);
  const pendingSlideFilesRef = useRef<Record<string, File>>({});

  const handleWrappedCoverUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const webp = await convertImageToWebp(file);
      const url = URL.createObjectURL(webp);
      pendingCoverFileRef.current = webp;
      setWrappedData((w) => ({ ...w, coverImage: url }));
    } catch {
      setError("Could not process image. Please try another photo.");
    } finally {
      e.target.value = "";
    }
  };

  const handleExtraSlideImageUpload = async (
    slideId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const webp = await convertImageToWebp(file);
      const url = URL.createObjectURL(webp);
      pendingSlideFilesRef.current[slideId] = webp;
      setWrappedData((w) => ({
        ...w,
        extraSlides: (w.extraSlides || []).map((s) =>
          s.id === slideId ? { ...s, image: url } : s
        ),
      }));
    } catch {
      setError("Could not process slide image.");
    } finally {
      e.target.value = "";
    }
  };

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
    template: mode,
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
        template: mode,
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
          template: mode,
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

  const finalizeGame = async (paymentPayload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    mockMode: boolean;
    freeOrder?: boolean;
  }) => {
    let finalWrapped = wrappedData;
    if (mode === "wrapped") {
      let coverUrl = wrappedData.coverImage;
      if (pendingCoverFileRef.current && isCloudinaryConfigured()) {
        const uploaded = await uploadToCloudinary(pendingCoverFileRef.current);
        coverUrl = uploaded.url;
      } else if (coverUrl?.startsWith("blob:")) {
        coverUrl = undefined;
      }

      const nextExtra = await Promise.all(
        (wrappedData.extraSlides || []).map(async (s) => {
          const pending = pendingSlideFilesRef.current[s.id];
          let imgUrl = s.image;
          if (pending && isCloudinaryConfigured()) {
            const uploaded = await uploadToCloudinary(pending);
            imgUrl = uploaded.url;
          } else if (imgUrl?.startsWith("blob:")) {
            imgUrl = undefined;
          }
          return { ...s, image: imgUrl };
        })
      );

      finalWrapped = {
        ...wrappedData,
        coverImage: coverUrl,
        extraSlides: nextExtra,
      };
    }

    const res = await fetch("/api/razorpay/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...paymentPayload,
        couponCode: appliedCoupon?.code || undefined,
        freeOrder: Boolean(paymentPayload.freeOrder),
        websiteInput: {
          template: mode,
          plan: "basic",
          names: {
            sender: senderName.trim(),
            partner: partnerName.trim(),
          },
          message: introNote.trim(),
          specialDate: new Date().toISOString().slice(0, 10),
          photos: finalWrapped.coverImage ? [finalWrapped.coverImage] : [],
          password: password.trim() || null,
          customSlug: hasValidCustomSlug ? cleanCustomSlug : "",
          email: ownerEmail.trim(),
          ownerEmail: ownerEmail.trim(),
          extraData:
            mode === "scratch"
              ? { scratchCoupons: coupons }
              : mode === "wheel"
              ? { wheelOptions }
              : mode === "likely"
              ? { likelyPrompts }
              : { wrappedData: finalWrapped },
        },
      }),
    });

    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Could not create your game.");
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
    setError(null);
    setIsPaying(true);

    try {
      const orderRes = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template: mode,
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
        await finalizeGame({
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
        throw new Error("Razorpay is loading. Please try again.");
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name:
          mode === "scratch"
            ? "LoveLink Scratch Coupons"
            : "LoveLink Date Wheel",
        description: "Personalised Couple Game (₹9)",
        order_id: orderData.orderId,
        prefill: { name: senderName.trim(), email: ownerEmail.trim() },
        theme: { color: "#7A1830" },
        modal: { ondismiss: () => setIsPaying(false) },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await finalizeGame({ ...response, mockMode: false });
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
    slug: `preview-${mode}`,
    template: mode,
    names: {
      sender: senderName.trim() || "Rohan",
      partner: partnerName.trim() || "Meera",
    },
    message: introNote.trim(),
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
    extraData:
      mode === "scratch"
        ? { scratchCoupons: coupons }
        : mode === "wheel"
        ? { wheelOptions }
        : mode === "likely"
        ? { likelyPrompts }
        : { wrappedData },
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
          Your Couple Game is Live! 💖
        </h2>
        <p className="mt-2 text-sm text-[#2A1118]/75">
          Send this link to <strong>{partnerName}</strong> right now!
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
              {copied ? "Copied!" : "Copy Link"}
            </button>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Hey ${partnerName}! I made a cute LoveLink couple game for us ❤️ Open it here: ${liveUrl}`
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
              Open Game
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        <p className="mt-5 text-xs text-[#2A1118]/60">
          Private edit link:{" "}
          <Link href={editUrl} className="font-semibold text-[#7A1830] underline">
            Manage / Edit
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

        {/* 1. Couple Info */}
        <section className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
            1. Personalise Names &amp; Welcome Note
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2A1118]">
                Your Name *
              </label>
              <input
                type="text"
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                placeholder="e.g. Rohan"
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
                placeholder="e.g. Meera"
                className="min-h-[44px] w-full rounded-xl border border-[#DFCFC3] px-3.5 text-sm outline-none focus:border-[#7A1830]"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-[#2A1118]">
                Your Email (Link &amp; Receipt) *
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
              Intro Message
            </label>
            <input
              type="text"
              value={introNote}
              onChange={(e) => setIntroNote(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#DFCFC3] px-3.5 text-sm outline-none focus:border-[#7A1830]"
            />
          </div>
        </section>

        {/* 2. Game Items Editor */}
        {mode === "scratch" && (
          <section className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
                  2. Customise Golden Scratch Cards ({coupons.length} / 6 Max)
                </h2>
                <p className="mt-1 text-xs text-[#2A1118]/65">
                  Edit the hidden promises your partner reveals when they scratch the gold foil.
                </p>
              </div>
              <button
                type="button"
                disabled={coupons.length >= 6}
                onClick={() =>
                  setCoupons((prev) => [
                    ...prev,
                    {
                      id: `sc_${Date.now()}`,
                      emoji: "💝",
                      title: "Surprise Treat on Me",
                      subtitle: "Redeemable anytime!",
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#7A1830] bg-[#FAF6F0] px-4 py-2 text-xs font-bold text-[#7A1830] disabled:opacity-45"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Card
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {coupons.map((c, idx) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-[#E8DAD0] bg-[#FFFDF9] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#7A1830]">
                      Card {idx + 1}
                    </span>
                    {coupons.length > 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          setCoupons((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-xs font-semibold text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={c.emoji}
                      onChange={(e) =>
                        setCoupons((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, emoji: e.target.value } : item
                          )
                        )
                      }
                      className="w-12 rounded-xl border border-[#DFCFC3] bg-white text-center text-lg outline-none"
                    />
                    <input
                      type="text"
                      value={c.title}
                      onChange={(e) =>
                        setCoupons((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, title: e.target.value } : item
                          )
                        )
                      }
                      className="min-h-[40px] w-full rounded-xl border border-[#DFCFC3] bg-white px-3 text-sm font-semibold outline-none"
                    />
                  </div>
                  <input
                    type="text"
                    value={c.subtitle}
                    onChange={(e) =>
                      setCoupons((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, subtitle: e.target.value } : item
                        )
                      )
                    }
                    className="mt-2 w-full rounded-xl border border-[#EDE0D6] bg-white px-3 py-2 text-xs text-[#2A1118]/80 outline-none"
                  />
                </div>
              ))}
            </div>
          </section>
        )}
        {mode === "wheel" && (
          <section className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
                  2. Customise Wheel Slices ({wheelOptions.length} / 8 Max)
                </h2>
                <p className="mt-1 text-xs text-[#2A1118]/65">
                  Add date ideas or cute romantic dares to your spinning wheel.
                </p>
              </div>
              <button
                type="button"
                disabled={wheelOptions.length >= 8}
                onClick={() =>
                  setWheelOptions((prev) => [
                    ...prev,
                    {
                      id: `wo_${Date.now()}`,
                      label: "Surprise Hug",
                      note: "Redeemable immediately!",
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#7A1830] bg-[#FAF6F0] px-4 py-2 text-xs font-bold text-[#7A1830] disabled:opacity-45"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Slice
              </button>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {wheelOptions.map((opt, idx) => (
                <div
                  key={opt.id}
                  className="rounded-2xl border border-[#E8DAD0] bg-[#FFFDF9] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#7A1830]">
                      Slice {idx + 1}
                    </span>
                    {wheelOptions.length > 3 && (
                      <button
                        type="button"
                        onClick={() =>
                          setWheelOptions((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="text-xs font-semibold text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={opt.label}
                    onChange={(e) =>
                      setWheelOptions((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, label: e.target.value } : item
                        )
                      )
                    }
                    className="mt-2 min-h-[40px] w-full rounded-xl border border-[#DFCFC3] bg-white px-3 text-sm font-semibold outline-none"
                  />
                  <input
                    type="text"
                    value={opt.note || ""}
                    onChange={(e) =>
                      setWheelOptions((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, note: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Short description when landed"
                    className="mt-2 w-full rounded-xl border border-[#EDE0D6] bg-white px-3 py-2 text-xs text-[#2A1118]/80 outline-none"
                  />
                </div>
              ))}
            </div>
          </section>
        )}
        {mode === "likely" && (
          <section className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-sm sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
                  2. Customise &ldquo;Who&apos;s More Likely To?&rdquo; ({likelyPrompts.length} / 12 Max)
                </h2>
                <p className="mt-1 text-xs text-[#2A1118]/65">
                  Pick your answer ({senderName.trim() || "You"} or{" "}
                  {partnerName.trim() || "Partner"}) for each prompt.
                </p>
              </div>
              <button
                type="button"
                disabled={likelyPrompts.length >= 12}
                onClick={() =>
                  setLikelyPrompts((prev) => [
                    ...prev,
                    {
                      id: `lp_${Date.now()}`,
                      prompt: "Who plans more surprise dates?",
                      senderPick: "sender",
                      note: "Always thinking of new memories!",
                    },
                  ])
                }
                className="inline-flex items-center gap-1 rounded-full border border-[#7A1830] bg-[#FAF6F0] px-4 py-2 text-xs font-bold text-[#7A1830] disabled:opacity-45"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Prompt
              </button>
            </div>

            <div className="mt-5 space-y-3">
              {likelyPrompts.map((item, idx) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E8DAD0] bg-[#FFFDF9] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#7A1830]">
                      Prompt {idx + 1}
                    </span>
                    {likelyPrompts.length > 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          setLikelyPrompts((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="text-xs font-semibold text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={item.prompt}
                    onChange={(e) =>
                      setLikelyPrompts((prev) =>
                        prev.map((p, i) =>
                          i === idx ? { ...p, prompt: e.target.value } : p
                        )
                      )
                    }
                    className="mt-2 min-h-[40px] w-full rounded-xl border border-[#DFCFC3] bg-white px-3 text-sm font-semibold outline-none"
                  />
                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#2A1118]/70">
                      Your pick:
                    </span>
                    {(["sender", "partner"] as const).map((side) => (
                      <button
                        key={side}
                        type="button"
                        onClick={() =>
                          setLikelyPrompts((prev) =>
                            prev.map((p, i) =>
                              i === idx ? { ...p, senderPick: side } : p
                            )
                          )
                        }
                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                          item.senderPick === side
                            ? "bg-[#7A1830] text-white"
                            : "border border-[#DFCFC3] bg-white text-[#2A1118]"
                        }`}
                      >
                        {side === "sender"
                          ? senderName.trim() || "Me"
                          : partnerName.trim() || "Partner"}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
        {mode === "wrapped" && (
          <section className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-sm sm:p-8">
            <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
              2. Personalise Your Couple Wrapped
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[#2A1118]">
                  Relationship Start Date (Auto-Calculates Days)
                </label>
                <input
                  type="date"
                  value={wrappedData.startDate}
                  onChange={(e) =>
                    setWrappedData((w) => ({ ...w, startDate: e.target.value }))
                  }
                  className="min-h-[42px] w-full rounded-xl border border-[#DFCFC3] px-3 text-sm outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[#2A1118]">
                  Our Signature Vibe Title
                </label>
                <input
                  type="text"
                  value={wrappedData.vibeTitle}
                  onChange={(e) =>
                    setWrappedData((w) => ({ ...w, vibeTitle: e.target.value }))
                  }
                  className="min-h-[42px] w-full rounded-xl border border-[#DFCFC3] px-3 text-sm outline-none"
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold text-[#2A1118]">
                Our Inside Joke
              </label>
              <input
                type="text"
                value={wrappedData.insideJoke}
                onChange={(e) =>
                  setWrappedData((w) => ({ ...w, insideJoke: e.target.value }))
                }
                className="min-h-[42px] w-full rounded-xl border border-[#DFCFC3] px-3 text-sm outline-none"
              />
            </div>
            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold text-[#2A1118]">
                Our Song / Late-Night Playlist
              </label>
              <input
                type="text"
                value={wrappedData.ourSong}
                onChange={(e) =>
                  setWrappedData((w) => ({ ...w, ourSong: e.target.value }))
                }
                className="min-h-[42px] w-full rounded-xl border border-[#DFCFC3] px-3 text-sm outline-none"
              />
            </div>
            <div className="mt-4 space-y-2">
              <label className="block text-xs font-bold text-[#2A1118]">
                Top 3 Core Memories
              </label>
              {wrappedData.topMemories.map((m, i) => (
                <input
                  key={i}
                  type="text"
                  value={m}
                  onChange={(e) =>
                    setWrappedData((w) => {
                      const next = [...w.topMemories];
                      next[i] = e.target.value;
                      return { ...w, topMemories: next };
                    })
                  }
                  className="min-h-[40px] w-full rounded-xl border border-[#DFCFC3] px-3 text-sm outline-none"
                />
              ))}
            </div>

            {/* Custom Cover Couple Photo */}
            <div className="mt-5 rounded-2xl border border-[#EDE0D6] bg-[#FAF6F0]/70 p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      wrappedData.coverImage || "/images/couple-wrapped-art.webp"
                    }
                    alt="Couple Wrapped cover preview"
                    className="h-14 w-14 rounded-full border-2 border-[#D4AF37]/70 object-cover"
                  />
                  <div>
                    <p className="text-xs font-bold text-[#2A1118]">
                      Personalise Couple Photo (Slide 1 &amp; Summary Card)
                    </p>
                    <p className="text-[11px] text-[#2A1118]/65">
                      Optional — upload your own photo or keep our romantic illustration.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFCFC3] bg-white px-3.5 py-1.5 text-xs font-bold text-[#4E1818] hover:bg-[#F1E6DB]">
                    <ImagePlus className="h-3.5 w-3.5" />
                    {wrappedData.coverImage ? "Change Photo" : "Upload Photo"}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleWrappedCoverUpload}
                      className="hidden"
                    />
                  </label>
                  {wrappedData.coverImage && (
                    <button
                      type="button"
                      onClick={() => {
                        pendingCoverFileRef.current = null;
                        setWrappedData((w) => ({ ...w, coverImage: undefined }));
                      }}
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Add More Custom Pages / Slides */}
            <div className="mt-5 border-t border-[#EDE0D6] pt-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#2A1118]">
                    Extra Story Pages ({(wrappedData.extraSlides || []).length} / 6)
                  </h3>
                  <p className="text-xs text-[#2A1118]/65">
                    Add more custom pages with your own heading, note &amp; photo.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={(wrappedData.extraSlides || []).length >= 6}
                  onClick={() =>
                    setWrappedData((w) => ({
                      ...w,
                      extraSlides: [
                        ...(w.extraSlides || []),
                        {
                          id: `ws_${Date.now()}`,
                          title: "Our Favourite Trip Together",
                          subtitle:
                            "Still smiling every time I look back at this day with you.",
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-[#7A1830] bg-[#FAF6F0] px-4 py-2 text-xs font-bold text-[#7A1830] disabled:opacity-45"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Page
                </button>
              </div>

              {(wrappedData.extraSlides || []).length > 0 && (
                <div className="mt-4 space-y-3">
                  {(wrappedData.extraSlides || []).map((s, idx) => (
                    <div
                      key={s.id}
                      className="rounded-2xl border border-[#E8DAD0] bg-[#FFFDF9] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-[#7A1830]">
                          Extra Page {idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            delete pendingSlideFilesRef.current[s.id];
                            setWrappedData((w) => ({
                              ...w,
                              extraSlides: (w.extraSlides || []).filter(
                                (item) => item.id !== s.id
                              ),
                            }));
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>

                      <input
                        type="text"
                        value={s.title}
                        onChange={(e) =>
                          setWrappedData((w) => ({
                            ...w,
                            extraSlides: (w.extraSlides || []).map((item) =>
                              item.id === s.id
                                ? { ...item, title: e.target.value }
                                : item
                            ),
                          }))
                        }
                        placeholder="Page heading"
                        className="mt-2 min-h-[40px] w-full rounded-xl border border-[#DFCFC3] bg-white px-3 text-sm font-semibold outline-none"
                      />
                      <textarea
                        rows={2}
                        value={s.subtitle}
                        onChange={(e) =>
                          setWrappedData((w) => ({
                            ...w,
                            extraSlides: (w.extraSlides || []).map((item) =>
                              item.id === s.id
                                ? { ...item, subtitle: e.target.value }
                                : item
                            ),
                          }))
                        }
                        placeholder="Write your memory or note for this page"
                        className="mt-2 w-full rounded-xl border border-[#EDE0D6] bg-white p-2.5 text-xs outline-none"
                      />

                      <div className="mt-2.5 flex flex-wrap items-center gap-3">
                        {s.image && (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={s.image}
                            alt={s.title}
                            className="h-12 w-12 rounded-lg border border-[#DFCFC3] object-cover"
                          />
                        )}
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DFCFC3] bg-white px-3 py-1.5 text-xs font-bold text-[#4E1818] hover:bg-[#F1E6DB]">
                          <ImagePlus className="h-3.5 w-3.5" />
                          {s.image ? "Change Photo" : "Add Photo (Optional)"}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleExtraSlideImageUpload(s.id, e)
                            }
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* 3. Checkout */}
        <section className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-sm sm:p-8">
          <h2 className="font-serif text-2xl font-bold text-[#2A1118]">
            3. Launch Your Game — Only ₹9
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
                    placeholder="e.g. rohan-meera-pass"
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

          <div className="mt-6 flex flex-col justify-between gap-4 border-t border-[#EDE0D6] pt-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs text-[#2A1118]/65">
                Instant link • 100% mobile-friendly • No subscription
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
                Preview Game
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
                  : `Pay ₹${finalTotal} & Create`}
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Live Preview Modal */}
      <dialog
        ref={previewDialogRef}
        onClose={() => setShowPreview(false)}
        className="m-auto h-[90vh] w-[94vw] max-w-2xl overflow-hidden rounded-3xl border border-[#E8DAD0] bg-[#2B0710] p-0 shadow-2xl backdrop:bg-black/60"
      >
        <div className="flex items-center justify-between border-b border-[#E8DAD0]/20 bg-[#2B0710] px-5 py-3 text-white">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F3DCA4]">
            <Heart className="h-3.5 w-3.5 fill-[#F3D18A] text-[#F3D18A]" />
            Live Couple Game Preview
          </span>
          <button
            type="button"
            onClick={() => {
              previewDialogRef.current?.close();
              setShowPreview(false);
            }}
            className="inline-flex items-center gap-1 rounded-full border border-white/25 px-3 py-1 text-xs font-bold text-white"
          >
            <X className="h-3.5 w-3.5" />
            Close
          </button>
        </div>
        <div className="h-[calc(90vh-49px)] overflow-y-auto">
          {showPreview &&
            (mode === "scratch" ? (
              <ScratchCouponsTemplate website={previewWebsite} previewMode />
            ) : mode === "wheel" ? (
              <SpinWheelTemplate website={previewWebsite} previewMode />
            ) : mode === "likely" ? (
              <WhosMoreLikelyTemplate website={previewWebsite} previewMode />
            ) : (
              <CoupleWrappedTemplate website={previewWebsite} previewMode />
            ))}
        </div>
      </dialog>
    </>
  );
}
