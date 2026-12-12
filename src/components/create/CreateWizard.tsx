"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Eye,
  Gift,
  Heart,
  ImagePlus,
  Loader2,
  Lock,
  MailOpen,
  MessageCircle,
  Music,
  Pause,
  Pencil,
  Play,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  MUSIC_TRACKS,
  PRICING_PLANS,
  TEMPLATES,
} from "@/lib/constants";
import { isCloudinaryConfigured, uploadToCloudinary } from "@/lib/cloudinary";
import {
  BASE_PRICE,
  calculateOrderPricing,
  CUSTOM_LINK_FEE,
  EXTRA_PHOTOS_PACK_FEE,
  EXTRA_PHOTOS_PACK_SIZE,
  FREE_PHOTOS_LIMIT,
  PASSWORD_LOCK_FEE,
} from "@/lib/pricing";
import { sanitizeCustomSlug } from "@/lib/slug";
import { PlanId, TemplateId } from "@/types/website";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (response: { error?: { description?: string } }) => void) => void;
    };
  }
}

const STEPS = [
  "Template",
  "Your Story",
  "Photos",
  "Music & Lock",
  "Checkout",
];

async function safeJson(res: Response) {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(
      `Server returned an unexpected response (${res.status}). Please refresh the page and try again.`
    );
  }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function CreateWizard({
  defaultTemplate,
}: {
  defaultTemplate?: TemplateId;
} = {}) {
  const searchParams = useSearchParams();
  const initialTemplate =
    defaultTemplate ||
    (searchParams.get("template") as TemplateId) ||
    "proposal";
  const initialPlan = (searchParams.get("plan") as PlanId) || "basic";
  const editSlugParam = searchParams.get("edit");
  const editTokenParam = searchParams.get("token");

  const [step, setStep] = useState<number>(1);
  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const previewDialogRef = useRef<HTMLDialogElement | null>(null);

  // Form state
  const [template, setTemplate] = useState<TemplateId>(
    TEMPLATES.some((t) => t.id === initialTemplate) ? initialTemplate : "proposal"
  );
  const [plan] = useState<PlanId>(
    PRICING_PLANS.some((p) => p.id === initialPlan) ? initialPlan : "basic"
  );
  const [useCustomSlug, setUseCustomSlug] = useState(false);
  const [customSlugInput, setCustomSlugInput] = useState("");
  const [slugStatus, setSlugStatus] = useState<{
    checking: boolean;
    available: boolean | null;
    suggestions?: string[];
    reason?: string;
  }>({ checking: false, available: null });
  const [usePasswordLock, setUsePasswordLock] = useState(false);
  const [customerEmail, setCustomerEmail] = useState("");
  const [senderName, setSenderName] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [message, setMessage] = useState("");
  const [specialDate, setSpecialDate] = useState("");
  const [specialDayType, setSpecialDayType] = useState("Our Anniversary");
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoNotes, setPhotoNotes] = useState<string[]>([]);
  const [music, setMusic] = useState<string>(MUSIC_TRACKS[0].id);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Template-specific fields
  const [proposalQuestion, setProposalQuestion] = useState(
    "So... will you marry me?"
  );
  const [birthdayAge, setBirthdayAge] = useState("");
  const [birthdayWishes, setBirthdayWishes] = useState([
    { label: "Endless Joy", sub: "Brightest days ahead" },
    { label: "Deepest Love", sub: "Always cherished" },
    { label: "Every Dream", sub: "Coming true for you" },
    { label: "Midnight Laughs", sub: "Moments we treasure" },
    { label: "Our Forever", sub: "Hand in hand" },
  ]);
  const [milestones, setMilestones] = useState([
    { title: "First Meet", subtitle: "A new beginning..." },
    { title: "First Chat", subtitle: "A simple hello..." },
    { title: "First Smile", subtitle: "A memory forever..." },
    { title: "Forever Together", subtitle: "A beautiful journey... ♡" },
  ]);
  const [reasons, setReasons] = useState([
    "The way your smile lights up my worst days instantly.",
    "How you make even ordinary errands feel like an adventure.",
    "Your kindness, warmth, and the way you care so deeply.",
    "Every late-night conversation where time just disappears.",
    "Because life is simply better with you in it.",
  ]);

  // UI & upload state
  const [uploadingCount, setUploadingCount] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);

  // Music preview
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const [previewPlayingId, setPreviewPlayingId] = useState<string | null>(null);

  // Success & Post-Creation Edit state
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);
  const [editToken, setEditToken] = useState<string | null>(null);
  const [isEditingCreated, setIsEditingCreated] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedEdit, setCopiedEdit] = useState(false);

  const selectedPlan =
    PRICING_PLANS.find((p) => p.id === plan) || PRICING_PLANS[0];
  const cleanCustomSlug = sanitizeCustomSlug(customSlugInput);
  const hasValidCustomSlug = useCustomSlug && cleanCustomSlug.length >= 3;
  const hasPassword = Boolean(password.trim());
  const pricing = calculateOrderPricing({
    hasCustomSlug: hasValidCustomSlug,
    hasPassword,
    photoCount: photos.length,
  });

  // Live custom slug availability check
  useEffect(() => {
    if (!useCustomSlug || cleanCustomSlug.length < 3) {
      setSlugStatus({ checking: false, available: null });
      return;
    }

    let active = true;
    setSlugStatus((prev) => ({ ...prev, checking: true }));
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/websites/check-slug?slug=${encodeURIComponent(cleanCustomSlug)}`
        );
        const data = await safeJson(res);
        if (!active) return;
        setSlugStatus({
          checking: false,
          available: Boolean(data.available),
          suggestions: data.suggestions,
          reason: data.reason,
        });
      } catch {
        if (active) setSlugStatus({ checking: false, available: null });
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [useCustomSlug, cleanCustomSlug]);

  useEffect(() => {
    return () => {
      previewAudioRef.current?.pause();
    };
  }, []);

  // Restore saved draft from localStorage on refresh (unless in edit mode)
  const [draftLoaded, setDraftLoaded] = useState(false);
  useEffect(() => {
    if (editSlugParam && editTokenParam) {
      setDraftLoaded(true);
      return;
    }
    try {
      const raw = localStorage.getItem("lovelink_create_draft_v1");
      if (raw) {
        const d = JSON.parse(raw);
        if (!defaultTemplate && d.template) setTemplate(d.template);
        if (typeof d.step === "number" && d.step >= 1 && d.step <= 5)
          setStep(d.step);
        if (typeof d.senderName === "string") setSenderName(d.senderName);
        if (typeof d.partnerName === "string") setPartnerName(d.partnerName);
        if (typeof d.message === "string") setMessage(d.message);
        if (typeof d.specialDate === "string") setSpecialDate(d.specialDate);
        if (typeof d.specialDayType === "string")
          setSpecialDayType(d.specialDayType);
        if (Array.isArray(d.photos)) setPhotos(d.photos);
        if (Array.isArray(d.photoNotes)) setPhotoNotes(d.photoNotes);
        if (typeof d.music === "string") setMusic(d.music);
        if (typeof d.password === "string") setPassword(d.password);
        if (typeof d.usePasswordLock === "boolean")
          setUsePasswordLock(d.usePasswordLock);
        if (typeof d.useCustomSlug === "boolean")
          setUseCustomSlug(d.useCustomSlug);
        if (typeof d.customSlugInput === "string")
          setCustomSlugInput(d.customSlugInput);
        if (typeof d.customerEmail === "string")
          setCustomerEmail(d.customerEmail);
        if (typeof d.proposalQuestion === "string")
          setProposalQuestion(d.proposalQuestion);
        if (typeof d.birthdayAge === "string") setBirthdayAge(d.birthdayAge);
        if (Array.isArray(d.birthdayWishes))
          setBirthdayWishes(d.birthdayWishes);
        if (Array.isArray(d.milestones)) setMilestones(d.milestones);
        if (Array.isArray(d.reasons)) setReasons(d.reasons);
      }
    } catch {
      // ignore
    } finally {
      setDraftLoaded(true);
    }
  }, [editSlugParam, editTokenParam, defaultTemplate]);

  // Auto-save draft to localStorage so refreshing never loses progress
  useEffect(() => {
    if (!draftLoaded || createdSlug || (editSlugParam && editTokenParam)) return;
    try {
      localStorage.setItem(
        "lovelink_create_draft_v1",
        JSON.stringify({
          step,
          template,
          senderName,
          partnerName,
          message,
          specialDate,
          specialDayType,
          photos,
          photoNotes,
          music,
          password,
          usePasswordLock,
          useCustomSlug,
          customSlugInput,
          customerEmail,
          proposalQuestion,
          birthdayAge,
          birthdayWishes,
          milestones,
          reasons,
        })
      );
    } catch {
      // ignore
    }
  }, [
    draftLoaded,
    createdSlug,
    editSlugParam,
    editTokenParam,
    step,
    template,
    senderName,
    partnerName,
    message,
    specialDate,
    specialDayType,
    photos,
    photoNotes,
    music,
    password,
    usePasswordLock,
    useCustomSlug,
    customSlugInput,
    customerEmail,
    proposalQuestion,
    birthdayAge,
    birthdayWishes,
    milestones,
    reasons,
  ]);

  // Load existing website when opened via ?edit=slug&token=...
  useEffect(() => {
    if (!editSlugParam || !editTokenParam) return;
    let active = true;

    const loadForEdit = async () => {
      try {
        const res = await fetch(
          `/api/websites/${encodeURIComponent(
            editSlugParam
          )}?editToken=${encodeURIComponent(editTokenParam)}`
        );
        if (!res.ok) return;
        const data = await safeJson(res);
        const w = data.website;
        if (!w || !active) return;

        setTemplate(w.template);
        setSenderName(w.names?.sender || "");
        setPartnerName(w.names?.partner || "");
        setMessage(w.message || "");
        if (w.specialDate) {
          const [d, occ] = String(w.specialDate).split("|");
          setSpecialDate(d || "");
          if (occ) setSpecialDayType(occ);
        }
        setPhotos(Array.isArray(w.photos) ? w.photos : []);
        if (w.extraData?.photoNotes) setPhotoNotes(w.extraData.photoNotes);
        if (w.extraData?.proposalQuestion)
          setProposalQuestion(w.extraData.proposalQuestion);
        if (w.extraData?.birthdayAge) setBirthdayAge(w.extraData.birthdayAge);
        if (w.extraData?.birthdayWishes)
          setBirthdayWishes(w.extraData.birthdayWishes);
        if (w.extraData?.milestones) setMilestones(w.extraData.milestones);
        if (w.extraData?.reasons) setReasons(w.extraData.reasons);
        setMusic(w.music || MUSIC_TRACKS[0].id);
        if (w.password) {
          setPassword(w.password);
          setUsePasswordLock(true);
        }
        setCreatedSlug(editSlugParam);
        setEditToken(editTokenParam);
        setIsEditingCreated(true);
        setStep(2);
      } catch {
        // ignore
      }
    };

    loadForEdit();
    return () => {
      active = false;
    };
  }, [editSlugParam, editTokenParam]);

  const goToStep = (nextStep: number) => {
    setError(null);
    setStep(nextStep);
    setTimeout(() => {
      stepHeadingRef.current?.focus();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);
  };

  const handleNext = () => {
    if (step === 2) {
      if (!senderName.trim() || !partnerName.trim() || !message.trim()) {
        setError("Please enter your name, your partner's name, and a message.");
        return;
      }
    }
    goToStep(Math.min(5, step + 1));
  };

  const handlePhotoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError(null);

    const remaining = selectedPlan.maxPhotos - photos.length;
    if (remaining <= 0) {
      setError(
        `Your ${selectedPlan.name} plan allows up to ${selectedPlan.maxPhotos} photos.`
      );
      return;
    }

    const fileArray = Array.from(files).slice(0, remaining);
    if (!isCloudinaryConfigured()) {
      setError(
        "Cloudinary env vars are not set yet. Configure NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET in .env.local, or use 'Add Sample Photos' below to preview."
      );
      return;
    }

    setUploadingCount(fileArray.length);
    try {
      for (let i = 0; i < fileArray.length; i++) {
        const file = fileArray[i];
        if (!file.type.startsWith("image/")) continue;
        const res = await uploadToCloudinary(file, (pct) => {
          setUploadProgress(pct);
        });
        setPhotos((prev) => [...prev, res.url].slice(0, selectedPlan.maxPhotos));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Photo upload failed.");
    } finally {
      setUploadingCount(0);
      setUploadProgress(0);
    }
  };

  const addSamplePhotos = () => {
    const samples = [
      "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
      "https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=900&q=80",
    ];
    setPhotos((prev) =>
      Array.from(new Set([...prev, ...samples])).slice(0, selectedPlan.maxPhotos)
    );
    setError(null);
  };

  const toggleMusicPreview = async (trackId: string, url: string) => {
    if (previewPlayingId === trackId) {
      previewAudioRef.current?.pause();
      setPreviewPlayingId(null);
      return;
    }

    previewAudioRef.current?.pause();
    const audio = new Audio(url);
    audio.volume = 0.45;
    previewAudioRef.current = audio;
    try {
      await audio.play();
      setPreviewPlayingId(trackId);
      audio.onended = () => setPreviewPlayingId(null);
    } catch {
      setPreviewPlayingId(null);
    }
  };

  const finalizeWebsiteCreation = async (paymentPayload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    mockMode: boolean;
  }) => {
    const verifyRes = await fetch("/api/razorpay/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...paymentPayload,
        websiteInput: {
          template,
          plan,
          names: {
            sender: senderName.trim(),
            partner: partnerName.trim(),
          },
          message: message.trim(),
          specialDate: specialDate
            ? `${specialDate}|${specialDayType.trim() || "Special Day"}`
            : "",
          photos,
          music,
          customSlug: hasValidCustomSlug ? cleanCustomSlug : "",
          password: password.trim() || null,
          email: customerEmail.trim(),
          extraData: {
            ...(template === "proposal"
              ? { proposalQuestion: proposalQuestion.trim() }
              : {}),
            ...(template === "birthday"
              ? {
                  birthdayAge: birthdayAge.trim(),
                  birthdayWishes: birthdayWishes.filter((w) => w.label.trim()),
                }
              : {}),
            ...(template === "timeline"
              ? { milestones: milestones.filter((m) => m.title.trim()) }
              : {}),
            ...(template === "reasons"
              ? { reasons: reasons.map((r) => r.trim()).filter(Boolean) }
              : {}),
            ...(photoNotes.some((n) => n.trim())
              ? { photoNotes: photoNotes.map((n) => n.trim()) }
              : {}),
          },
        },
      }),
    });

    const data = await safeJson(verifyRes);
    if (!verifyRes.ok) {
      throw new Error(data.error || "Failed to create your website.");
    }

    // Store locally as fallback if Firestore Admin isn't configured in dev
    if (!data.persistedToFirestore && data.website && typeof window !== "undefined") {
      try {
        localStorage.setItem(
          `lovelink_site_${data.slug}`,
          JSON.stringify(data.website)
        );
      } catch {
        // Ignore storage quota errors
      }
    }

    setCreatedSlug(data.slug);
    if (data.editToken) {
      setEditToken(data.editToken);
    }
    setEmailSent(Boolean(data.emailSent));
    setIsEditingCreated(false);
    try {
      localStorage.removeItem("lovelink_create_draft_v1");
    } catch {
      // ignore
    }
  };

  const handleSaveCreatedEdits = async () => {
    if (!createdSlug || !editToken) return;
    setError(null);
    setIsSavingEdit(true);

    const payload = {
      template,
      plan,
      names: {
        sender: senderName.trim(),
        partner: partnerName.trim(),
      },
      message: message.trim(),
      specialDate: specialDate
        ? `${specialDate}|${specialDayType.trim() || "Special Day"}`
        : "",
      photos,
      music,
      password:
        selectedPlan.isPremium && password.trim() ? password.trim() : null,
      extraData: {
        ...(template === "proposal"
          ? { proposalQuestion: proposalQuestion.trim() }
          : {}),
        ...(template === "birthday"
          ? {
              birthdayAge: birthdayAge.trim(),
              birthdayWishes: birthdayWishes.filter((w) => w.label.trim()),
            }
          : {}),
        ...(template === "timeline"
          ? { milestones: milestones.filter((m) => m.title.trim()) }
          : {}),
        ...(template === "reasons"
          ? { reasons: reasons.map((r) => r.trim()).filter(Boolean) }
          : {}),
        ...(photoNotes.some((n) => n.trim())
          ? { photoNotes: photoNotes.map((n) => n.trim()) }
          : {}),
      },
    };

    try {
      const res = await fetch(
        `/api/websites/${encodeURIComponent(createdSlug)}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ editToken, websiteInput: payload }),
        }
      );
      const data = await safeJson(res);
      if (!res.ok) {
        throw new Error(data.error || "Failed to save changes.");
      }

      // Sync localStorage fallback if present
      if (!data.persistedToFirestore && typeof window !== "undefined") {
        try {
          const existingRaw = localStorage.getItem(`lovelink_site_${createdSlug}`);
          const existing = existingRaw ? JSON.parse(existingRaw) : {};
          localStorage.setItem(
            `lovelink_site_${createdSlug}`,
            JSON.stringify({ ...existing, ...payload })
          );
        } catch {
          // ignore
        }
      }

      setIsEditingCreated(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save changes.");
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleCheckout = async () => {
    if (useCustomSlug && cleanCustomSlug.length < 3) {
      setError("Custom link must be at least 3 characters (letters, numbers, or hyphens).");
      return;
    }
    if (useCustomSlug && slugStatus.available === false) {
      setError(
        `"/s/${cleanCustomSlug}" is already taken. Please pick another custom link.`
      );
      return;
    }
    if (!customerEmail.trim() || !customerEmail.includes("@")) {
      setError(
        "Please enter a valid email address to receive your Live Link & Edit/Delete Link."
      );
      return;
    }

    setError(null);
    setIsPaying(true);

    try {
      const orderRes = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customSlug: hasValidCustomSlug ? cleanCustomSlug : "",
          hasPassword,
          photoCount: photos.length,
        }),
      });

      const orderData = await safeJson(orderRes);
      if (!orderRes.ok) {
        throw new Error(orderData.error || "Could not create payment order.");
      }

      if (orderData.mockMode) {
        // Test mode when Razorpay keys are not yet configured
        await finalizeWebsiteCreation({
          razorpay_order_id: orderData.orderId,
          razorpay_payment_id: `pay_test_${Date.now()}`,
          razorpay_signature: "test_signature",
          mockMode: true,
        });
        setIsPaying(false);
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        throw new Error("Razorpay Checkout failed to load. Please try again.");
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "LoveLink",
        description: `${selectedPlan.name} — Gift Website for ${partnerName}`,
        order_id: orderData.orderId,
        prefill: {
          name: senderName,
          email: customerEmail.trim(),
        },
        notes: {
          partner: partnerName,
          template,
        },
        theme: {
          color: "#e11d48",
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await finalizeWebsiteCreation({
              ...response,
              mockMode: false,
            });
          } catch (err) {
            setError(
              err instanceof Error ? err.message : "Payment verification failed."
            );
          } finally {
            setIsPaying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setIsPaying(false);
          },
        },
      });

      rzp.on("payment.failed", (resp) => {
        setError(
          resp?.error?.description ||
            "Payment failed. Please try again or use another UPI/card."
        );
        setIsPaying(false);
      });

      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment failed.");
      setIsPaying(false);
    }
  };

  // Success View
  if (createdSlug && !isEditingCreated) {
    const origin =
      typeof window !== "undefined"
        ? window.location.origin
        : process.env.NEXT_PUBLIC_APP_URL || "https://lovelink.in";
    const fullUrl = `${origin}/s/${createdSlug}`;
    const editUrl = editToken
      ? `${origin}/create?edit=${encodeURIComponent(
          createdSlug
        )}&token=${encodeURIComponent(editToken)}`
      : null;
    const whatsappText = encodeURIComponent(
      `Hey ${partnerName} ❤️ I made a little surprise website just for you! Tap to open: ${fullUrl}`
    );

    const copyLink = async () => {
      try {
        await navigator.clipboard.writeText(fullUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        // ignore
      }
    };

    const copyEditLink = async () => {
      if (!editUrl) return;
      try {
        await navigator.clipboard.writeText(editUrl);
        setCopiedEdit(true);
        setTimeout(() => setCopiedEdit(false), 2500);
      } catch {
        // ignore
      }
    };

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto max-w-xl rounded-3xl border border-rose-200 bg-white p-6 text-center shadow-2xl shadow-rose-500/15 sm:p-10"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-romantic text-white shadow-lg shadow-rose-500/30">
          <Heart className="h-8 w-8 fill-white" />
        </div>

        <h1 className="mt-5 font-serif text-3xl font-bold text-rose-950">
          Your LoveLink is Live!
        </h1>
        <p className="mt-2 text-sm text-rose-950/75">
          Everything is ready for <strong>{partnerName}</strong>. Share this
          unique link on WhatsApp and watch the magic happen.
        </p>

        <div className="mt-6 flex items-center justify-between gap-2 rounded-2xl border border-rose-200 bg-rose-50/70 p-3 text-left">
          <span className="truncate font-mono text-sm font-semibold text-rose-900">
            {fullUrl}
          </span>
          <button
            type="button"
            onClick={copyLink}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-rose-700 shadow-sm hover:bg-rose-100"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy
              </>
            )}
          </button>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href={`https://wa.me/?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-500/25 transition-transform hover:scale-[1.02]"
          >
            <MessageCircle className="h-5 w-5 fill-white" />
            Share on WhatsApp
          </a>
          <Link
            href={`/s/${createdSlug}`}
            className="inline-flex min-h-[50px] flex-1 items-center justify-center gap-2 rounded-full bg-gradient-romantic px-6 py-3 text-sm font-bold text-white shadow-lg shadow-rose-500/25 transition-transform hover:scale-[1.02]"
          >
            Open Surprise
            <ExternalLink className="h-4 w-4" />
          </Link>
        </div>

        {editUrl && (
          <div className="mt-5 rounded-2xl border border-purple-200 bg-purple-50/50 p-4 text-left">
            <p className="text-[11px] font-bold uppercase tracking-wider text-purple-700">
              Private Edit Link (Save this to edit anytime)
            </p>
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="truncate font-mono text-xs text-purple-900">
                {editUrl}
              </span>
              <button
                type="button"
                onClick={copyEditLink}
                className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-purple-700 shadow-sm hover:bg-purple-100"
              >
                {copiedEdit ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>
            {emailSent && customerEmail && (
              <p className="mt-2 text-xs font-semibold text-emerald-700">
                Sent both links to {customerEmail}!
              </p>
            )}
          </div>
        )}

        {editToken && (
          <button
            type="button"
            onClick={() => {
              setIsEditingCreated(true);
              goToStep(2);
            }}
            className="mt-4 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50/70 px-5 py-2.5 text-sm font-semibold text-rose-800 transition-colors hover:bg-rose-100"
          >
            <Pencil className="h-4 w-4" />
            Edit Details Now
          </button>
        )}
      </motion.div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Progress Bar */}
      <nav aria-label="Creation progress" className="mb-6 pt-3 sm:mb-8">
        <ol className="grid grid-cols-5 gap-2">
          {STEPS.map((label, idx) => {
            const num = idx + 1;
            const isCurrent = step === num;
            const isDone = step > num;
            return (
              <li
                key={label}
                aria-current={isCurrent ? "step" : undefined}
                className="flex flex-col items-center text-center"
              >
                <button
                  type="button"
                  onClick={() => (num < step || (isEditingCreated && num <= 4)) && goToStep(num)}
                  disabled={!isEditingCreated && num > step}
                  className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all ${
                    isCurrent
                      ? "bg-gradient-romantic text-white shadow-md shadow-rose-500/30 ring-4 ring-rose-100"
                      : isDone
                      ? "bg-rose-500 text-white"
                      : "border border-rose-200 bg-white text-rose-400"
                  }`}
                >
                  {isDone ? <Check className="h-4 w-4" /> : num}
                </button>
                <span
                  className={`mt-1.5 hidden text-[11px] font-semibold sm:block ${
                    isCurrent ? "text-rose-700" : "text-rose-950/50"
                  }`}
                >
                  {label}
                </span>
              </li>
            );
          })}
        </ol>
        <p className="mt-2.5 text-center text-xs font-bold text-rose-700 sm:hidden">
          Step {step} of {STEPS.length}: {STEPS[step - 1]}
        </p>
      </nav>

      {/* Wizard Card */}
      <div className="rounded-3xl border border-rose-100 bg-white p-6 shadow-xl shadow-rose-500/5 sm:p-10">
        {error && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700"
          >
            {error}
          </div>
        )}

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
            >
              <h1
                ref={stepHeadingRef}
                tabIndex={-1}
                className="font-serif text-2xl font-bold text-rose-950 outline-none sm:text-3xl"
              >
                Step 1: Choose a Template
              </h1>
              <p className="mt-1 text-sm text-rose-950/70">
                Pick the vibe that fits your surprise best.
              </p>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {TEMPLATES.map((tpl) => {
                  const active = template === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setTemplate(tpl.id)}
                      className={`flex items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition-all ${
                        active
                          ? "border-rose-500 bg-rose-50/60 shadow-md shadow-rose-500/10"
                          : "border-rose-100 bg-white hover:border-rose-200"
                      }`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={tpl.previewImage}
                        alt={tpl.name}
                        width={64}
                        height={64}
                        className="h-16 w-16 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-serif text-base font-bold text-rose-950">
                            {tpl.name}
                          </h2>
                          {active && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-white">
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-xs text-rose-950/70 line-clamp-2">
                          {tpl.tagline}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
            >
              <h1
                ref={stepHeadingRef}
                tabIndex={-1}
                className="font-serif text-2xl font-bold text-rose-950 outline-none sm:text-3xl"
              >
                Step 2: Personalize Your Message
              </h1>
              <p className="mt-1 text-sm text-rose-950/70">
                Tell us who this surprise is for and write from the heart.
              </p>

              <div className="mt-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="sender-name"
                      className="mb-1.5 block text-sm font-semibold text-rose-950"
                    >
                      Your Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="sender-name"
                      type="text"
                      required
                      enterKeyHint="next"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder="e.g. Aarav"
                      className="min-h-[48px] w-full rounded-xl border border-rose-200 bg-rose-50/30 px-4 text-rose-950 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="partner-name"
                      className="mb-1.5 block text-sm font-semibold text-rose-950"
                    >
                      Partner&apos;s Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="partner-name"
                      type="text"
                      required
                      enterKeyHint="next"
                      value={partnerName}
                      onChange={(e) => setPartnerName(e.target.value)}
                      placeholder="e.g. Priya"
                      className="min-h-[48px] w-full rounded-xl border border-rose-200 bg-rose-50/30 px-4 text-rose-950 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="special-date"
                      className="mb-1.5 block text-sm font-semibold text-rose-950"
                    >
                      Special Date
                    </label>
                    <input
                      id="special-date"
                      type="date"
                      value={specialDate}
                      onChange={(e) => setSpecialDate(e.target.value)}
                      className="min-h-[48px] w-full rounded-xl border border-rose-200 bg-rose-50/30 px-4 text-rose-950 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="special-day-type"
                      className="mb-1.5 block text-sm font-semibold text-rose-950"
                    >
                      Which Day Is This?
                    </label>
                    <input
                      id="special-day-type"
                      type="text"
                      value={specialDayType}
                      onChange={(e) => setSpecialDayType(e.target.value)}
                      placeholder="e.g. Our Anniversary, First Met, Birthday"
                      className="min-h-[48px] w-full rounded-xl border border-rose-200 bg-rose-50/30 px-4 text-rose-950 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {[
                    "Our Anniversary",
                    "First Met",
                    "Her Birthday",
                    "Proposal Day",
                    "First Date",
                  ].map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSpecialDayType(tag)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        specialDayType === tag
                          ? "bg-rose-500 text-white"
                          : "border border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100"
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>

                <div>
                  <label
                    htmlFor="love-message"
                    className="mb-1.5 block text-sm font-semibold text-rose-950"
                  >
                    Your Love Message <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    id="love-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Write something unforgettable..."
                    className="w-full rounded-xl border border-rose-200 bg-rose-50/30 p-4 text-rose-950 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
                  />
                </div>

                {/* Template-Specific Fields */}
                {template === "proposal" && (
                  <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4">
                    <label
                      htmlFor="proposal-question"
                      className="block text-sm font-bold text-rose-950"
                    >
                      Your Big Proposal Question
                    </label>
                    <p className="mb-2 mt-0.5 text-xs text-rose-950/65">
                      Shown above the &ldquo;Yes, I Do!&rdquo; and playful
                      &ldquo;Maybe...?&rdquo; buttons.
                    </p>
                    <input
                      id="proposal-question"
                      type="text"
                      value={proposalQuestion}
                      onChange={(e) => setProposalQuestion(e.target.value)}
                      placeholder="So... will you marry me?"
                      className="min-h-[48px] w-full rounded-xl border border-rose-200 bg-white px-4 text-rose-950 outline-none focus:border-rose-500"
                    />
                  </div>
                )}

                {template === "birthday" && (
                  <div className="space-y-4 rounded-2xl border border-purple-200 bg-purple-50/40 p-4">
                    <div>
                      <label
                        htmlFor="birthday-age"
                        className="mb-1.5 block text-sm font-bold text-rose-950"
                      >
                        Turning Age / Milestone (Optional)
                      </label>
                      <input
                        id="birthday-age"
                        type="text"
                        value={birthdayAge}
                        onChange={(e) => setBirthdayAge(e.target.value)}
                        placeholder="e.g. 22nd or 25th"
                        className="min-h-[48px] w-full rounded-xl border border-purple-200 bg-white px-4 text-rose-950 outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-purple-700">
                            Birthday Lantern Wishes ({birthdayWishes.length})
                          </p>
                          <p className="mt-0.5 text-xs text-rose-950/65">
                            Your partner taps each lantern to light it up. Write
                            a short wish title and a 1-line note for each.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setBirthdayWishes((prev) => [
                              ...prev,
                              { label: "", sub: "" },
                            ])
                          }
                          className="rounded-full bg-purple-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-purple-700"
                        >
                          + Add Lantern
                        </button>
                      </div>
                      <div className="mt-3 space-y-3">
                        {birthdayWishes.map((w, i) => (
                          <div
                            key={i}
                            className="rounded-xl border border-purple-200/80 bg-white/80 p-3"
                          >
                            <div className="mb-1.5 flex items-center justify-between">
                              <p className="text-[11px] font-bold text-purple-700">
                                Lantern #{i + 1}
                              </p>
                              {birthdayWishes.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setBirthdayWishes((prev) =>
                                      prev.filter((_, idx) => idx !== i)
                                    )
                                  }
                                  className="text-[11px] font-semibold text-purple-600 hover:text-red-600"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                            <div className="grid gap-2 sm:grid-cols-2">
                              <input
                                type="text"
                                aria-label={`Lantern ${i + 1} wish title`}
                                value={w.label}
                                onChange={(e) => {
                                  const next = [...birthdayWishes];
                                  next[i] = { ...next[i], label: e.target.value };
                                  setBirthdayWishes(next);
                                }}
                                placeholder={`Wish Title (e.g. Endless Joy)`}
                                className="min-h-[42px] rounded-xl border border-purple-200 bg-white px-3 text-sm"
                              />
                              <input
                                type="text"
                                aria-label={`Lantern ${i + 1} sweet note`}
                                value={w.sub}
                                onChange={(e) => {
                                  const next = [...birthdayWishes];
                                  next[i] = { ...next[i], sub: e.target.value };
                                  setBirthdayWishes(next);
                                }}
                                placeholder={`Sweet Note (e.g. Brightest days ahead)`}
                                className="min-h-[42px] rounded-xl border border-purple-200 bg-white px-3 text-sm"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {template === "timeline" && (
                  <div className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50/40 p-4">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                        4 Love Story Milestones
                      </p>
                      <p className="mt-0.5 text-xs text-rose-950/65">
                        Customize the 4 chapters of your journey—each has a
                        short title and a 1-line memory note.
                      </p>
                    </div>
                    {milestones.map((m, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-rose-200/80 bg-white/80 p-3"
                      >
                        <p className="mb-1.5 text-[11px] font-bold text-rose-700">
                          Chapter #{i + 1}
                        </p>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            aria-label={`Chapter ${i + 1} title`}
                            value={m.title}
                            onChange={(e) => {
                              const next = [...milestones];
                              next[i] = { ...next[i], title: e.target.value };
                              setMilestones(next);
                            }}
                            placeholder="Title (e.g. First Meet)"
                            className="min-h-[42px] rounded-xl border border-rose-200 bg-white px-3 text-sm"
                          />
                          <input
                            type="text"
                            aria-label={`Chapter ${i + 1} note`}
                            value={m.subtitle}
                            onChange={(e) => {
                              const next = [...milestones];
                              next[i] = { ...next[i], subtitle: e.target.value };
                              setMilestones(next);
                            }}
                            placeholder="Memory Note (e.g. A new beginning...)"
                            className="min-h-[42px] rounded-xl border border-rose-200 bg-white px-3 text-sm"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {template === "reasons" && (
                  <div className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50/40 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                          Reasons I Love You ({reasons.length})
                        </p>
                        <p className="mt-0.5 text-xs text-rose-950/65">
                          Each reason appears as a swipeable love card for your
                          partner.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setReasons((prev) => [...prev, ""])}
                        className="rounded-full bg-rose-500 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-600"
                      >
                        + Add Reason
                      </button>
                    </div>
                    <div className="space-y-2.5">
                      {reasons.map((r, i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-rose-200/80 bg-white/80 p-3"
                        >
                          <div className="mb-1.5 flex items-center justify-between">
                            <span className="text-[11px] font-bold text-rose-700">
                              Reason #{i + 1}
                            </span>
                            {reasons.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setReasons((prev) =>
                                    prev.filter((_, idx) => idx !== i)
                                  )
                                }
                                className="text-[11px] font-semibold text-rose-500 hover:text-red-600"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                          <input
                            type="text"
                            aria-label={`Reason ${i + 1}`}
                            value={r}
                            onChange={(e) => {
                              const next = [...reasons];
                              next[i] = e.target.value;
                              setReasons(next);
                            }}
                            placeholder={`Write reason #${i + 1}...`}
                            className="min-h-[42px] w-full rounded-xl border border-rose-200 bg-white px-3 text-sm"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Optional Custom URL in Step 2 (+₹10) */}
                <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-rose-950">
                        Custom URL Link (+₹{CUSTOM_LINK_FEE})
                      </p>
                      <p className="text-xs text-rose-950/65">
                        Personalize your URL (e.g. /s/aarav-loves-priya) instead
                        of a random code.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={useCustomSlug}
                      onClick={() => setUseCustomSlug((v) => !v)}
                      className={`relative flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                        useCustomSlug ? "bg-rose-500" : "bg-rose-200"
                      }`}
                    >
                      <span
                        className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                          useCustomSlug ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {useCustomSlug && (
                    <div className="mt-3">
                      <div className="flex items-center overflow-hidden rounded-xl border border-rose-200 bg-white">
                        <span className="bg-rose-50 px-3 py-3 text-xs font-bold text-rose-700">
                          /s/
                        </span>
                        <input
                          type="text"
                          aria-label="Custom link slug in step 2"
                          value={customSlugInput}
                          onChange={(e) => setCustomSlugInput(e.target.value)}
                          placeholder={`${
                            partnerName.toLowerCase().replace(/[^a-z0-9]/g, "") ||
                            "priya"
                          }-forever`}
                          className="min-h-[44px] flex-1 px-3 text-sm text-rose-950 outline-none"
                        />
                      </div>
                      {cleanCustomSlug && (
                        <p className="mt-1.5 text-xs font-medium text-rose-700">
                          Preview: <code>/s/{cleanCustomSlug}</code> (+₹
                          {CUSTOM_LINK_FEE})
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
            >
              <h1
                ref={stepHeadingRef}
                tabIndex={-1}
                className="font-serif text-2xl font-bold text-rose-950 outline-none sm:text-3xl"
              >
                Step 3: Upload Couple Photos
              </h1>
              <p className="mt-1 text-sm text-rose-950/70">
                Upload up to {selectedPlan.maxPhotos} photos ({photos.length}/
                {selectedPlan.maxPhotos} added). First {FREE_PHOTOS_LIMIT}{" "}
                photos are included in ₹{BASE_PRICE}; every extra{" "}
                {EXTRA_PHOTOS_PACK_SIZE} photos is +₹{EXTRA_PHOTOS_PACK_FEE}.
              </p>

              {pricing.extraPhotosFee > 0 && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-700">
                  Extra Photos Add-on: +{pricing.extraPhotosCount} photos (
                  {pricing.extraPhotoPacks} × {EXTRA_PHOTOS_PACK_SIZE}-pack) = +₹
                  {pricing.extraPhotosFee}
                </div>
              )}

              <div className="mt-7 space-y-6">
                <label
                  htmlFor="photo-upload"
                  className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-rose-300 bg-rose-50/50 p-8 text-center transition-colors hover:bg-rose-50"
                >
                  <ImagePlus className="h-10 w-10 text-rose-500" />
                  <span className="mt-3 text-sm font-bold text-rose-950">
                    {uploadingCount > 0
                      ? `Uploading (${uploadProgress}%)...`
                      : "Tap to select photos"}
                  </span>
                  <span className="mt-1 text-xs text-rose-950/60">
                    JPG, PNG, WebP • Fast Cloudinary CDN
                  </span>
                  <input
                    id="photo-upload"
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadingCount > 0}
                    onChange={(e) => handlePhotoUpload(e.target.files)}
                    className="sr-only"
                  />
                </label>

                {!isCloudinaryConfigured() && (
                  <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
                    <span>
                      Cloudinary keys not set in <code>.env.local</code> yet.
                    </span>
                    <button
                      type="button"
                      onClick={addSamplePhotos}
                      className="shrink-0 rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
                    >
                      Add Sample Photos
                    </button>
                  </div>
                )}

                {photos.length > 0 && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {photos.map((url, idx) => (
                        <div
                          key={url + idx}
                          className="group relative overflow-hidden rounded-2xl border border-rose-100 bg-rose-50/50 p-2"
                        >
                          <div className="relative aspect-square overflow-hidden rounded-xl">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={url}
                              alt={`Uploaded memory ${idx + 1}`}
                              className="h-full w-full object-cover"
                            />
                            {idx === 0 ? (
                              <span className="absolute left-1.5 top-1.5 rounded-md bg-rose-600/95 px-2 py-0.5 text-[10px] font-bold text-white shadow">
                                Cover
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setPhotos((prev) => {
                                    const next = [...prev];
                                    const [picked] = next.splice(idx, 1);
                                    return [picked, ...next];
                                  });
                                  setPhotoNotes((prev) => {
                                    const next = [...prev];
                                    const pickedNote =
                                      next.splice(idx, 1)[0] ?? "";
                                    return [pickedNote, ...next];
                                  });
                                }}
                                className="absolute left-1.5 top-1.5 rounded-md bg-black/65 px-2 py-1 text-[10px] font-bold text-white backdrop-blur-sm transition-colors hover:bg-rose-600"
                              >
                                Set Cover
                              </button>
                            )}
                            <button
                              type="button"
                              aria-label={`Remove photo ${idx + 1}`}
                              onClick={() => {
                                setPhotos((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                );
                                setPhotoNotes((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                );
                              }}
                              className="absolute right-1.5 top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-red-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <input
                            type="text"
                            aria-label={`Note for photo ${idx + 1}`}
                            value={photoNotes[idx] || ""}
                            onChange={(e) => {
                              const next = [...photoNotes];
                              next[idx] = e.target.value;
                              setPhotoNotes(next);
                            }}
                            placeholder={`Note for photo #${idx + 1}`}
                            className="mt-2 min-h-[38px] w-full rounded-lg border border-rose-200 bg-white px-2.5 text-xs text-rose-950 outline-none focus:border-rose-500"
                          />
                        </div>
                      ))}

                      {/* Bottom-of-grid Add More Photos Card */}
                      {photos.length < selectedPlan.maxPhotos && (
                        <label
                          htmlFor="photo-upload"
                          className="flex min-h-[160px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-rose-300 bg-rose-50/40 p-4 text-center transition-colors hover:bg-rose-50"
                        >
                          <ImagePlus className="h-8 w-8 text-rose-500" />
                          <span className="mt-2 text-xs font-bold text-rose-900">
                            {uploadingCount > 0
                              ? `Uploading (${uploadProgress}%)...`
                              : "+ Add More Photos"}
                          </span>
                          <span className="mt-0.5 text-[11px] text-rose-950/60">
                            {photos.length}/{selectedPlan.maxPhotos} added
                          </span>
                        </label>
                      )}
                    </div>
                  </div>
                )}

                {/* Optional Custom URL in Step 2 (+₹10) */}
                <div className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-rose-950">
                        Custom URL Link (+₹{CUSTOM_LINK_FEE})
                      </p>
                      <p className="text-xs text-rose-950/65">
                        Personalize your URL (e.g. /s/aarav-loves-priya) instead
                        of a random code.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={useCustomSlug}
                      onClick={() => setUseCustomSlug((v) => !v)}
                      className={`relative flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                        useCustomSlug ? "bg-rose-500" : "bg-rose-200"
                      }`}
                    >
                      <span
                        className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                          useCustomSlug ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {useCustomSlug && (
                    <div className="mt-3">
                      <div className="flex items-center overflow-hidden rounded-xl border border-rose-200 bg-white">
                        <span className="bg-rose-50 px-3 py-3 text-xs font-bold text-rose-700">
                          /s/
                        </span>
                        <input
                          type="text"
                          aria-label="Custom link slug in step 2"
                          value={customSlugInput}
                          onChange={(e) => setCustomSlugInput(e.target.value)}
                          placeholder={`${
                            partnerName.toLowerCase().replace(/[^a-z0-9]/g, "") ||
                            "priya"
                          }-forever`}
                          className="min-h-[44px] flex-1 px-3 text-sm text-rose-950 outline-none"
                        />
                      </div>
                      {cleanCustomSlug && (
                        <p className="mt-1.5 text-xs font-medium text-rose-700">
                          Preview: <code>/s/{cleanCustomSlug}</code> (+₹
                          {CUSTOM_LINK_FEE})
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
            >
              <h1
                ref={stepHeadingRef}
                tabIndex={-1}
                className="font-serif text-2xl font-bold text-rose-950 outline-none sm:text-3xl"
              >
                Step 4: Music &amp; Secret Password
              </h1>
              <p className="mt-1 text-sm text-rose-950/70">
                Choose a romantic soundtrack and optionally lock your page.
              </p>

              <div className="mt-6 space-y-6">
                <div>
                  <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-rose-950">
                    <Music className="h-4 w-4 text-rose-500" />
                    Select Background Music (5 Royalty-Free Tracks)
                  </h2>
                  <div className="space-y-2.5">
                    {MUSIC_TRACKS.map((track) => {
                      const active = music === track.id;
                      const playing = previewPlayingId === track.id;
                      return (
                        <div
                          key={track.id}
                          className={`flex items-center justify-between gap-3 rounded-2xl border p-3.5 transition-all ${
                            active
                              ? "border-rose-500 bg-rose-50/70"
                              : "border-rose-100 bg-white"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setMusic(track.id)}
                            className="flex flex-1 items-center gap-3 text-left"
                          >
                            <span
                              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                                active
                                  ? "border-rose-500 bg-rose-500 text-white"
                                  : "border-rose-300"
                              }`}
                            >
                              {active && <Check className="h-3 w-3" />}
                            </span>
                            <div>
                              <p className="text-sm font-bold text-rose-950">
                                {track.title}
                              </p>
                              <p className="text-xs text-rose-950/60">
                                {track.mood} • {track.duration}
                              </p>
                            </div>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              toggleMusicPreview(track.id, track.url)
                            }
                            aria-label={
                              playing ? `Stop ${track.title}` : `Preview ${track.title}`
                            }
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-700 hover:bg-rose-200"
                          >
                            {playing ? (
                              <Pause className="h-4 w-4" />
                            ) : (
                              <Play className="h-4 w-4 translate-x-0.5" />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Password Lock (+₹10 Add-on) */}
                <div className="rounded-2xl border border-purple-200 bg-purple-50/50 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="secret-password"
                      className="flex items-center gap-2 text-sm font-bold text-rose-950"
                    >
                      <Lock className="h-4 w-4 text-purple-600" />
                      Secret Password Lock (Optional)
                    </label>
                    <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-700">
                      +₹{PASSWORD_LOCK_FEE} Add-on
                    </span>
                  </div>

                  <div className="mt-3">
                    <div className="relative">
                      <input
                        id="secret-password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => {
                          setPassword(e.target.value);
                          setUsePasswordLock(Boolean(e.target.value.trim()));
                        }}
                        placeholder="e.g. 1402 or our anniversary"
                        className="min-h-[48px] w-full rounded-xl border border-purple-200 bg-white px-4 pr-20 text-rose-950 outline-none focus:border-purple-500"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-pressed={showPassword}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1 text-xs font-semibold text-purple-700 hover:bg-purple-100"
                      >
                        {showPassword ? "Hide" : "Show"}
                      </button>
                    </div>
                    <p className="mt-1.5 text-xs text-rose-950/60">
                      Leave blank for free direct access, or set a password for
                      +₹{PASSWORD_LOCK_FEE}.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 5 && (
            <motion.div
              key="step5"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
            >
              <h1
                ref={stepHeadingRef}
                tabIndex={-1}
                className="font-serif text-2xl font-bold text-rose-950 outline-none sm:text-3xl"
              >
                Step 5: Review &amp; Pay (Starts at ₹{BASE_PRICE})
              </h1>
              <p className="mt-1 text-sm text-rose-950/70">
                Base surprise website is just ₹{BASE_PRICE}. Add optional ₹10
                upgrades below.
              </p>

              {/* Base Plan Banner */}
              <div className="mt-6 flex items-center justify-between rounded-2xl border-2 border-rose-500 bg-rose-50/70 p-4 shadow-sm">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-500">
                    Base LoveLink Website
                  </span>
                  <p className="mt-0.5 text-xs text-rose-950/70">
                    All 5 templates • Up to 20 photos • Music • Instant link
                  </p>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold text-rose-950/45 line-through">
                    ₹99
                  </span>
                  <span className="text-2xl font-extrabold text-rose-950">
                    ₹{BASE_PRICE}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    50% OFF
                  </span>
                </div>
              </div>

              {/* Add-on 1: Personalize Link (+₹10) */}
              <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50/40 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-rose-950">
                      Personalized Custom Link (+₹{CUSTOM_LINK_FEE})
                    </p>
                    <p className="text-xs text-rose-950/65">
                      Choose a custom URL like /s/aarav-loves-priya instead of a
                      random code.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={useCustomSlug}
                    onClick={() => setUseCustomSlug((v) => !v)}
                    className={`relative flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                      useCustomSlug ? "bg-rose-500" : "bg-rose-200"
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        useCustomSlug ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {useCustomSlug && (
                  <div className="mt-3">
                    <div className="flex items-center overflow-hidden rounded-xl border border-rose-200 bg-white">
                      <span className="bg-rose-50 px-3 py-3 text-xs font-bold text-rose-700">
                        /s/
                      </span>
                      <input
                        type="text"
                        aria-label="Custom link slug"
                        value={customSlugInput}
                        onChange={(e) => setCustomSlugInput(e.target.value)}
                        placeholder={`${
                          partnerName.toLowerCase().replace(/[^a-z0-9]/g, "") ||
                          "priya"
                        }-forever`}
                        className="min-h-[44px] flex-1 px-3 text-sm text-rose-950 outline-none"
                      />
                    </div>
                    {cleanCustomSlug && (
                      <div className="mt-1.5 space-y-1.5">
                        <p className="text-xs font-medium text-rose-700">
                          Preview: <code>/s/{cleanCustomSlug}</code> (+₹
                          {CUSTOM_LINK_FEE})
                        </p>
                        {slugStatus.checking ? (
                          <p className="text-xs text-rose-950/60">
                            Checking availability...
                          </p>
                        ) : slugStatus.available === true ? (
                          <p className="text-xs font-bold text-emerald-700">
                            ✓ /s/{cleanCustomSlug} is available!
                          </p>
                        ) : slugStatus.available === false ? (
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-red-600">
                              ✕ {slugStatus.reason || "Already taken."}
                            </p>
                            {slugStatus.suggestions && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[11px] text-rose-950/65">
                                  Try:
                                </span>
                                {slugStatus.suggestions.map((sug) => (
                                  <button
                                    key={sug}
                                    type="button"
                                    onClick={() => setCustomSlugInput(sug)}
                                    className="rounded-full border border-rose-200 bg-white px-2.5 py-0.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                                  >
                                    /s/{sug}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Add-on 2: Secret Password Lock (+₹10) */}
              <div className="mt-4 rounded-2xl border border-purple-200 bg-purple-50/40 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-rose-950">
                      Secret Password Lock (+₹{PASSWORD_LOCK_FEE})
                    </p>
                    <p className="text-xs text-rose-950/65">
                      Protect your surprise so only your partner can unlock it.
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={usePasswordLock || hasPassword}
                    onClick={() => {
                      const next = !(usePasswordLock || hasPassword);
                      setUsePasswordLock(next);
                      if (!next) setPassword("");
                    }}
                    className={`relative flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
                      usePasswordLock || hasPassword
                        ? "bg-purple-600"
                        : "bg-purple-200"
                    }`}
                  >
                    <span
                      className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        usePasswordLock || hasPassword
                          ? "translate-x-5"
                          : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>

                {(usePasswordLock || hasPassword) && (
                  <div className="mt-3">
                    <input
                      type="text"
                      aria-label="Secret password for link"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter secret password (e.g. 1402)"
                      className="min-h-[44px] w-full rounded-xl border border-purple-200 bg-white px-4 text-sm text-rose-950 outline-none focus:border-purple-500"
                    />
                  </div>
                )}
              </div>

              {/* Customer Email for Live Link & Edit/Delete Link */}
              <div className="mt-4 rounded-2xl border border-rose-200 bg-white p-4">
                <label
                  htmlFor="customer-email"
                  className="block text-sm font-bold text-rose-950"
                >
                  Your Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  id="customer-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-2 min-h-[48px] w-full rounded-xl border border-rose-200 bg-rose-50/30 px-4 text-sm text-rose-950 outline-none focus:border-rose-500"
                />
                <p className="mt-1.5 text-xs text-rose-950/60">
                  Required to receive your Live Link and to edit or delete your
                  site anytime at /manage.
                </p>
              </div>

              {/* Order Summary */}
              <div className="mt-6 rounded-2xl border border-rose-100 bg-rose-50/40 p-5">
                <h2 className="text-sm font-bold text-rose-950">
                  Order Summary
                </h2>
                <dl className="mt-3 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-rose-950/65">Template</dt>
                    <dd className="font-semibold text-rose-950">
                      {TEMPLATES.find((t) => t.id === template)?.name}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-rose-950/65">Couple</dt>
                    <dd className="font-semibold text-rose-950">
                      {senderName} ♥ {partnerName}
                    </dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-rose-950/65">
                      Base LoveLink (includes {FREE_PHOTOS_LIMIT} photos)
                    </dt>
                    <dd className="flex items-center gap-1.5 font-semibold text-rose-950">
                      <span className="text-xs text-rose-950/45 line-through">
                        ₹99
                      </span>
                      <span>₹{pricing.basePrice}</span>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        Launch Discount
                      </span>
                    </dd>
                  </div>
                  {pricing.extraPhotosFee > 0 && (
                    <div className="flex justify-between text-pink-700">
                      <dt>
                        Extra Photos (+{pricing.extraPhotosCount} pics •{" "}
                        {pricing.extraPhotoPacks} × ₹{EXTRA_PHOTOS_PACK_FEE})
                      </dt>
                      <dd className="font-semibold">
                        +₹{pricing.extraPhotosFee}
                      </dd>
                    </div>
                  )}
                  {pricing.customSlugFee > 0 && (
                    <div className="flex justify-between text-rose-700">
                      <dt>Personalized Link (/s/{cleanCustomSlug})</dt>
                      <dd className="font-semibold">
                        +₹{pricing.customSlugFee}
                      </dd>
                    </div>
                  )}
                  {pricing.passwordFee > 0 && (
                    <div className="flex justify-between text-purple-700">
                      <dt>Secret Password Lock</dt>
                      <dd className="font-semibold">+₹{pricing.passwordFee}</dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-rose-200/70 pt-2 text-base font-bold text-rose-950">
                    <dt>Total Payable</dt>
                    <dd>₹{pricing.total}</dd>
                  </div>
                </dl>
              </div>

              <button
                type="button"
                onClick={() => previewDialogRef.current?.showModal()}
                className="mt-5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-rose-300 bg-rose-50/70 px-6 py-3 text-sm font-bold text-rose-800 transition-colors hover:bg-rose-100"
              >
                <Eye className="h-4 w-4" />
                Preview Your Surprise Card Before Paying
              </button>

              <button
                type="button"
                disabled={isPaying}
                onClick={handleCheckout}
                className="mt-3 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-gradient-romantic px-6 py-3.5 text-base font-bold text-white shadow-xl shadow-rose-500/30 transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60"
              >
                {isPaying ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    Pay ₹{pricing.total} &amp; Generate Link
                  </>
                )}
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-xs text-rose-950/55">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Secured by Razorpay • Instant link delivery
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="mt-10 flex items-center justify-between gap-4 border-t border-rose-100 pt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => goToStep(step - 1)}
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-full border border-rose-200 px-5 py-2.5 text-sm font-semibold text-rose-900 hover:bg-rose-50"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </button>
          ) : (
            <div />
          )}

          {isEditingCreated ? (
            <button
              type="button"
              disabled={isSavingEdit}
              onClick={handleSaveCreatedEdits}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-gradient-romantic px-6 py-2.5 text-sm font-bold text-white shadow-md transition-transform hover:scale-[1.02] disabled:opacity-60"
            >
              {isSavingEdit ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Check className="h-4 w-4" />
                  Save Changes to /s/{createdSlug}
                </>
              )}
            </button>
          ) : step < 5 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-rose-950 px-6 py-2.5 text-sm font-semibold text-white shadow-md transition-transform hover:scale-[1.02]"
            >
              Continue
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : null}
        </div>
      </div>

      {/* Live Envelope Card Preview Dialog */}
      <dialog
        ref={previewDialogRef}
        aria-label="Preview your surprise card"
        onClick={(e) => {
          if (e.target === previewDialogRef.current)
            previewDialogRef.current?.close();
        }}
        className="w-[92vw] max-w-md rounded-[2rem] border border-rose-200 bg-gradient-to-b from-[#fff7f9] via-[#ffecf0] to-[#ffe1e8] p-7 text-center text-rose-950 shadow-2xl outline-none"
      >
        <button
          type="button"
          onClick={() => previewDialogRef.current?.close()}
          aria-label="Close preview"
          className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-rose-800 shadow hover:bg-white"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 via-pink-500 to-purple-600 text-white shadow-lg ring-4 ring-white">
          <MailOpen className="h-6 w-6" />
        </div>

        <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-white/90 px-3.5 py-1 text-xs font-bold text-rose-700">
          <Gift className="h-3.5 w-3.5 text-rose-500" />
          A Special Gift For You
        </span>

        <h2 className="mt-4 flex items-center justify-center gap-2 font-script text-4xl font-bold text-rose-950">
          <span>Hey {partnerName || "Partner"}</span>
          <Heart className="h-6 w-6 fill-rose-500 text-rose-500" />
        </h2>

        <p className="mt-3 font-serif text-sm text-rose-950/80">
          {senderName || "You"} sent you a personalized surprise.
        </p>

        {photos[0] && (
          <div className="mx-auto mt-4 w-40 overflow-hidden rounded-xl border-4 border-white shadow-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={photos[0]}
              alt="Cover preview"
              className="aspect-square w-full object-cover"
            />
          </div>
        )}

        <p className="mt-4 text-xs text-rose-950/60">
          Template:{" "}
          <strong>{TEMPLATES.find((t) => t.id === template)?.name}</strong> •{" "}
          {photos.length} photo(s)
        </p>

        <button
          type="button"
          onClick={() => previewDialogRef.current?.close()}
          className="mt-5 min-h-[46px] w-full rounded-full bg-gradient-romantic px-6 py-2.5 text-sm font-bold text-white shadow-lg"
        >
          Looks Great — Back to Checkout
        </button>
      </dialog>
    </div>
  );
}
