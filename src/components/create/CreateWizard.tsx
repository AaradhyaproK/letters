"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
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
  Heart,
  Home,
  ImagePlus,
  Loader2,
  Lock,
  MessageCircle,
  Mic,
  Pencil,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import {
  DEMO_WEBSITES,
  PRICING_PLANS,
  TEMPLATES,
} from "@/lib/constants";
import {
  convertImageToWebp,
  isCloudinaryConfigured,
  uploadAudioToCloudinary,
  uploadToCloudinary,
} from "@/lib/cloudinary";
import {
  BASE_PRICE,
  calculateOrderPricing,
  isWeddingTemplate,
  CUSTOM_LINK_FEE,
  EXTRA_PHOTOS_PACK_FEE,
  EXTRA_PHOTOS_PACK_SIZE,
  FREE_PHOTOS_LIMIT,
  PASSWORD_LOCK_FEE,
  WEDDING_BASE_PRICE,
} from "@/lib/pricing";
import { sanitizeCustomSlug } from "@/lib/slug";
import { PlanId, TemplateId, WebsiteData, WebsiteExtraData } from "@/types/website";
import { KeepsakeQrCard } from "@/components/create/KeepsakeQrCard";
import { SurpriseRenderer } from "@/components/surprise/SurpriseRenderer";
import type { GatewayEditSection } from "@/components/surprise/templates/RoyalGatewayTemplate";
import { trackEvent } from "@/lib/analytics";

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
  "Voice & Lock",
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

  const hasPreselectedTemplate = Boolean(
    defaultTemplate || searchParams.get("template")
  );
  const [step, setStep] = useState<number>(hasPreselectedTemplate ? 2 : 1);
  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const previewDialogRef = useRef<HTMLDialogElement | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewDemoId, setPreviewDemoId] = useState<TemplateId | null>(null);

  const openLivePreview = () => {
    setPreviewDemoId(null);
    setIsPreviewOpen(true);
    previewDialogRef.current?.showModal();
  };

  const openDemoPreview = (tplId: TemplateId) => {
    setPreviewDemoId(tplId);
    setIsPreviewOpen(true);
    previewDialogRef.current?.showModal();
  };

  const closeLivePreview = () => {
    previewDialogRef.current?.close();
    setIsPreviewOpen(false);
    setPreviewDemoId(null);
  };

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
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Template-specific fields
  const [proposalQuestion, setProposalQuestion] = useState(
    "So... will you marry me?"
  );
  const [proposalNote, setProposalNote] = useState(
    "My favourite part of that day was you."
  );
  const [voiceNoteUrl, setVoiceNoteUrl] = useState("");
  const [studioViewport, setStudioViewport] = useState<"desktop" | "mobile">("desktop");
  const [isMobileStudioOpen, setIsMobileStudioOpen] = useState(false);
  const studioIframeRef = useRef<HTMLIFrameElement | null>(null);
  const mobileStudioIframeRef = useRef<HTMLIFrameElement | null>(null);
  const studioStageRef = useRef<HTMLDivElement | null>(null);
  const [studioStageSize, setStudioStageSize] = useState({ width: 760, height: 680 });
  const livePreviewWebsiteRef = useRef<WebsiteData | null>(null);
  const handleJumpFromPreviewRef = useRef<((section: GatewayEditSection) => void) | null>(null);
  const isWedding = isWeddingTemplate(template);
  const isRamMandir = template === "ram-mandir";
  const isTempleStudio = template === "kedarnath" || isRamMandir;
  const isBirthdayStudio = template === "birthday";
  const isTimelineStudio = template === "timeline";
  const isProposalStudio = template === "proposal";
  const isReasonsStudio = template === "reasons";
  const isGalleryStudio = template === "gallery";
  const isClassicWeddingStudio = template === "wedding";
  const hasStudio =
    template === "royal-gateway" ||
    isTempleStudio ||
    isBirthdayStudio ||
    isTimelineStudio ||
    isProposalStudio ||
    isReasonsStudio ||
    isGalleryStudio ||
    isClassicWeddingStudio;
  const isSideBySide = hasStudio && step >= 2;
  const weddingTitle = isTimelineStudio
    ? "Love Story Timeline"
    : isBirthdayStudio
      ? "Northern Lights Birthday"
      : isProposalStudio
        ? "Velvet Rose Valentine"
        : isReasonsStudio
          ? "Reasons I Love You"
          : isGalleryStudio
            ? "3D Photo Album"
            : isClassicWeddingStudio
              ? "Classic Royal Wedding"
              : isRamMandir
                ? "Ram Mandir Wedding"
                : isTempleStudio
                  ? "Kedarnath Wedding"
                  : "Royal Wedding";
  const studioDemo =
    DEMO_WEBSITES[
      isTimelineStudio
        ? "demo-timeline"
        : isBirthdayStudio
          ? "demo-birthday"
          : isProposalStudio
            ? "demo-proposal"
            : isReasonsStudio
              ? "demo-reasons"
              : isGalleryStudio
                ? "demo-gallery"
                : isClassicWeddingStudio
                  ? "demo-wedding"
                  : isRamMandir
                    ? "demo-ram-mandir"
                    : isTempleStudio
                      ? "demo-kedarnath"
                      : "demo-gateway"
    ];

  useEffect(() => {
    if (!isSideBySide) return;
    const el = studioStageRef.current;
    if (!el) return;
    const updateSize = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setStudioStageSize({
          width: rect.width,
          height: rect.height,
        });
      }
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isSideBySide, studioViewport]);

  useEffect(() => {
    if (!isSideBySide) return;
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || typeof data !== "object") return;
      if (data.type === "STUDIO_READY" && livePreviewWebsiteRef.current) {
        studioIframeRef.current?.contentWindow?.postMessage(
          { type: "STUDIO_UPDATE", website: livePreviewWebsiteRef.current },
          window.location.origin
        );
        mobileStudioIframeRef.current?.contentWindow?.postMessage(
          { type: "STUDIO_UPDATE", website: livePreviewWebsiteRef.current },
          window.location.origin
        );
      } else if (data.type === "STUDIO_EDIT_SECTION" && data.section) {
        handleJumpFromPreviewRef.current?.(data.section as GatewayEditSection);
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [isSideBySide]);

  useEffect(() => {
    if (!isSideBySide || !livePreviewWebsiteRef.current) return;
    studioIframeRef.current?.contentWindow?.postMessage(
      { type: "STUDIO_UPDATE", website: livePreviewWebsiteRef.current },
      window.location.origin
    );
    mobileStudioIframeRef.current?.contentWindow?.postMessage(
      { type: "STUDIO_UPDATE", website: livePreviewWebsiteRef.current },
      window.location.origin
    );
  });

  const lastStudioDemo = useRef<WebsiteData | null>(null);
  const [pendingVoiceBlob, setPendingVoiceBlob] = useState<Blob | null>(null);
  const [pendingVoicePreviewUrl, setPendingVoicePreviewUrl] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceError, setVoiceError] = useState("");
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pendingPhotoFilesRef = useRef<Map<string, File>>(new Map());
  const confirmedVoiceBlobRef = useRef<Blob | null>(null);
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
  const [weddingVenue, setWeddingVenue] = useState(
    "The Taj Lake Palace Courtyard"
  );
  const [weddingCity, setWeddingCity] = useState("Udaipur, Rajasthan");
  const [weddingAddress, setWeddingAddress] = useState(
    "Pichola, Udaipur, Rajasthan 313001"
  );
  const [weddingMapUrl, setWeddingMapUrl] = useState("");
  const [weddingTime, setWeddingTime] = useState("18:15");
  const [weddingBlessing, setWeddingBlessing] = useState(
    "With the blessings of our parents & elders"
  );
  const [groomParents, setGroomParents] = useState(
    "S/o Smt. Sunita & Shri Rajeshwar Sharma"
  );
  const [brideParents, setBrideParents] = useState(
    "D/o Smt. Meenakshi & Shri Vikramaditya Mehta"
  );
  const [travelNote, setTravelNote] = useState(
    "Nearest Airport: 35 mins • Railway Station: 15 mins"
  );
  const [rsvpPhone, setRsvpPhone] = useState("");
  const [weddingPortrait, setWeddingPortrait] = useState("");
  const pendingPortraitFileRef = useRef<File | null>(null);
  const [weddingEvents, setWeddingEvents] = useState([
    {
      title: "Haldi & Chooda",
      date: "Day 1 • Morning",
      time: "10:30",
      venue: "Lily Pond Courtyard",
      dressCode: "Shades of Marigold & Ivory",
    },
    {
      title: "Mehendi & Sangeet Night",
      date: "Day 1 • Evening",
      time: "19:00",
      venue: "Durbar Royal Ballroom",
      dressCode: "Indo-Western & Emerald",
    },
    {
      title: "Baraat & Shubh Pheras",
      date: "Wedding Day • Muhurat",
      time: "16:30",
      venue: "Lotus Mandap, Lakefront",
      dressCode: "Traditional Crimson & Gold",
    },
    {
      title: "Grand Royal Reception",
      date: "Wedding Night",
      time: "20:30",
      venue: "Mewar Imperial Hall",
      dressCode: "Evening Silk & Sherwani",
    },
  ]);

  useEffect(() => {
    if (
      isWedding &&
      (specialDayType === "Our Anniversary" || specialDayType === "Her Birthday")
    ) {
      setSpecialDayType("Shubh Vivah");
    }
  }, [isWedding, specialDayType]);

  // Shift only the sample itinerary. Manually edited ceremony dates stay independent.
  const changeWeddingDate = (next: string) => {
    setSpecialDate(next);
    if (!isTempleStudio || !specialDate || !next) return;
    const demoDay = Date.parse(studioDemo.specialDate.split("|")[0]);
    const sample = studioDemo.extraData?.weddingEvents ?? [];
    const shift = Date.parse(next) - Date.parse(specialDate);
    if (!Number.isFinite(shift)) return;
    setWeddingEvents(events => events.map(event => {
      const original = sample.find(item => item.title === event.title);
      if (!original || Date.parse(event.date) - Date.parse(specialDate) !== Date.parse(original.date) - demoDay) return event;
      return { ...event, date: new Date(Date.parse(event.date) + shift).toISOString().slice(0, 10) };
    }));
  };

  const handlePortraitUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const webpFile = await convertImageToWebp(file);
      const previewUrl = URL.createObjectURL(webpFile);
      if (weddingPortrait.startsWith("blob:")) {
        URL.revokeObjectURL(weddingPortrait);
      }
      pendingPortraitFileRef.current = webpFile;
      setWeddingPortrait(previewUrl);
    } catch {
      setError("Could not process portrait image. Please try another photo.");
    } finally {
      e.target.value = "";
    }
  };

  // UI & upload state
  const [uploadingCount, setUploadingCount] = useState(0);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isPaying, setIsPaying] = useState(false);

  // Success & Post-Creation Edit state
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);
  const [editToken, setEditToken] = useState<string | null>(null);
  const [isEditingCreated, setIsEditingCreated] = useState(false);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [copied, setCopied] = useState(false);
  const [copiedEdit, setCopiedEdit] = useState(false);

  const [draftLoaded, setDraftLoaded] = useState(false);
  const draftKey = initialTemplate === "kedarnath" || initialTemplate === "ram-mandir"
    ? `lovelink_create_draft_v1_${initialTemplate.replace("-", "_")}`
    : "lovelink_create_draft_v1";

  const loadWeddingDetails = useCallback((extra: WebsiteExtraData) => {
    setWeddingTime(extra.weddingTime ?? "");
    setWeddingVenue(extra.weddingVenue ?? "");
    setWeddingCity(extra.weddingCity ?? "");
    setWeddingAddress(extra.weddingAddress ?? "");
    setWeddingMapUrl(extra.weddingMapUrl ?? "");
    setWeddingBlessing(extra.weddingBlessing ?? "");
    setGroomParents(extra.groomParents ?? "");
    setBrideParents(extra.brideParents ?? "");
    setTravelNote(extra.travelNote ?? "");
    setRsvpPhone(extra.rsvpPhone ?? "");
    setWeddingEvents((extra.weddingEvents ?? []).map(ev => ({
      ...ev, dressCode: ev.dressCode ?? "",
    })));
  }, []);

  // Keep the preview, checkout and restored invitation on the same wedding data.
  const weddingDetails = useMemo(() => ({
    weddingVenue: (weddingVenue || "").trim(),
    weddingCity: (weddingCity || "").trim(),
    weddingAddress: (weddingAddress || "").trim(),
    weddingMapUrl: (weddingMapUrl || "").trim(),
    weddingTime: (weddingTime || "").trim(),
    weddingBlessing: (weddingBlessing || "").trim(),
    groomParents: (groomParents || "").trim(),
    brideParents: (brideParents || "").trim(),
    travelNote: (travelNote || "").trim(),
    rsvpPhone: (rsvpPhone || "").trim(),
    weddingEvents,
  }), [weddingVenue, weddingCity, weddingAddress, weddingMapUrl, weddingTime,
    weddingBlessing, groomParents, brideParents, travelNote, rsvpPhone, weddingEvents]);

  useEffect(() => {
    if (!draftLoaded || !isSideBySide || editSlugParam || editToken || lastStudioDemo.current === studioDemo) return;
    const previous = lastStudioDemo.current;
    lastStudioDemo.current = studioDemo;
    // Replace untouched examples when switching designs, preserving personal edits.
    if (!senderName || senderName === previous?.names.sender) setSenderName(studioDemo.names.sender);
    if (!partnerName || partnerName === previous?.names.partner) setPartnerName(studioDemo.names.partner);
    if (!message || message === previous?.message) setMessage(studioDemo.message);
    if (!specialDate || specialDate === (previous?.specialDate || "").split("|")[0]) {
      const [date, occasion] = (studioDemo.specialDate || "").split("|");
      setSpecialDate(date || "");
      setSpecialDayType(occasion || "");
    }
    if (!previous) {
      loadWeddingDetails(studioDemo.extraData ?? {});
    } else {
      const original = previous.extraData ?? {};
      const next = studioDemo.extraData ?? {};
      if (weddingDetails.weddingTime === original.weddingTime) setWeddingTime(next.weddingTime ?? "");
      if (weddingDetails.weddingVenue === original.weddingVenue) setWeddingVenue(next.weddingVenue ?? "");
      if (weddingDetails.weddingCity === original.weddingCity) setWeddingCity(next.weddingCity ?? "");
      if (weddingDetails.weddingAddress === original.weddingAddress) setWeddingAddress(next.weddingAddress ?? "");
      if (weddingDetails.weddingMapUrl === (original.weddingMapUrl ?? "")) setWeddingMapUrl(next.weddingMapUrl ?? "");
      if (weddingDetails.weddingBlessing === original.weddingBlessing) setWeddingBlessing(next.weddingBlessing ?? "");
      if (weddingDetails.groomParents === original.groomParents) setGroomParents(next.groomParents ?? "");
      if (weddingDetails.brideParents === original.brideParents) setBrideParents(next.brideParents ?? "");
      if (weddingDetails.rsvpPhone === (original.rsvpPhone ?? "")) setRsvpPhone(next.rsvpPhone ?? "");
      if (JSON.stringify(weddingDetails.weddingEvents) === JSON.stringify(original.weddingEvents)) {
        setWeddingEvents((next.weddingEvents ?? []).map(ev => ({ ...ev, dressCode: ev.dressCode ?? "" })));
      }
    }
    if (!weddingPortrait || weddingPortrait === previous?.extraData?.weddingPortrait) {
      setWeddingPortrait(isTempleStudio ? studioDemo.extraData?.weddingPortrait ?? "" : "");
    }
    if (!photos.length || JSON.stringify(photos) === JSON.stringify(previous?.photos)) {
      setPhotos(studioDemo.photos);
      setPhotoNotes(studioDemo.extraData?.photoNotes ?? []);
    }
  }, [draftLoaded, isSideBySide, editSlugParam, editToken, studioDemo, senderName,
    partnerName, message, specialDate, weddingDetails, weddingPortrait, isTempleStudio, photos, loadWeddingDetails]);

  const selectedPlan =
    PRICING_PLANS.find((p) => p.id === plan) || PRICING_PLANS[0];
  const cleanCustomSlug = sanitizeCustomSlug(customSlugInput);
  const hasValidCustomSlug = useCustomSlug && cleanCustomSlug.length >= 3;
  const hasPassword = Boolean(password.trim());
  const pricing = calculateOrderPricing({
    template,
    hasCustomSlug: hasValidCustomSlug,
    hasPassword,
    photoCount: photos.length,
  });

  // Coupon state
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    label: string;
    discountAmount: number;
    finalTotal: number;
  } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  const finalTotal = appliedCoupon
    ? Math.max(0, pricing.total - appliedCoupon.discountAmount)
    : pricing.total;

  // Keep applied coupon discount in sync if user toggles add-ons after applying
  useEffect(() => {
    if (!appliedCoupon) return;
    let active = true;
    const syncCoupon = async () => {
      try {
        const res = await fetch("/api/coupons/validate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code: appliedCoupon.code,
            template,
            hasCustomSlug: hasValidCustomSlug,
            hasPassword,
            photoCount: photos.length,
          }),
        });
        const data = await safeJson(res);
        if (!active) return;
        if (!res.ok || !data.valid) {
          setAppliedCoupon(null);
          setCouponError(data.error || "Coupon is no longer valid for this order.");
        } else {
          setAppliedCoupon({
            code: data.code,
            label: data.label,
            discountAmount: Number(data.discountAmount) || 0,
            finalTotal: Number(data.finalTotal) ?? pricing.total,
          });
        }
      } catch {
        // Keep current state if transient network issue
      }
    };
    syncCoupon();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pricing.total]);

  const handleApplyCoupon = async () => {
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError("Please enter a coupon code.");
      return;
    }
    setCouponLoading(true);
    setCouponError(null);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          template,
          hasCustomSlug: hasValidCustomSlug,
          hasPassword,
          photoCount: photos.length,
        }),
      });
      const data = await safeJson(res);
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
      setCouponInput(data.code);
    } catch {
      setCouponError("Could not validate coupon right now. Please try again.");
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponError(null);
    setCouponInput("");
  };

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

  // Restore saved draft from localStorage on refresh (unless in edit mode)
  useEffect(() => {
    if (editSlugParam && editTokenParam) {
      setDraftLoaded(true);
      return;
    }
    try {
      const raw = localStorage.getItem(draftKey);
      if (raw) {
        const d = JSON.parse(raw);
        if (hasPreselectedTemplate && d.template !== initialTemplate) return;
        if (!hasPreselectedTemplate && d.template) setTemplate(d.template);
        if (d.weddingDetails && isWeddingTemplate(d.template)) {
          loadWeddingDetails(d.weddingDetails);
          setWeddingPortrait(d.weddingDetails.weddingPortrait || "");
          if (d.step !== 1 && (d.template === "kedarnath" || d.template === "ram-mandir" || d.template === "royal-gateway")) {
            lastStudioDemo.current = DEMO_WEBSITES[d.template === "ram-mandir" ? "demo-ram-mandir" : d.template === "kedarnath" ? "demo-kedarnath" : "demo-gateway"];
          }
        }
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
        if (typeof d.proposalNote === "string")
          setProposalNote(d.proposalNote);
        if (typeof d.voiceNoteUrl === "string")
          setVoiceNoteUrl(d.voiceNoteUrl);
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
  }, [editSlugParam, editTokenParam, hasPreselectedTemplate, initialTemplate, draftKey, loadWeddingDetails]);

  // Auto-save draft to localStorage so refreshing never loses progress
  useEffect(() => {
    if (!draftLoaded || createdSlug || (editSlugParam && editTokenParam)) return;
    try {
      localStorage.setItem(
        draftKey,
        JSON.stringify({
          step,
          template,
          weddingDetails: isWedding ? {
            ...weddingDetails,
            weddingPortrait: weddingPortrait.startsWith("blob:") ? "" : weddingPortrait,
          } : undefined,
          senderName,
          partnerName,
          message,
          specialDate,
          specialDayType,
          photos: photos.filter((p) => !p.startsWith("blob:")),
          photoNotes,
          password,
          usePasswordLock,
          useCustomSlug,
          customSlugInput,
          customerEmail,
          proposalQuestion,
          proposalNote,
          voiceNoteUrl: voiceNoteUrl.startsWith("blob:") ? "" : voiceNoteUrl,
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
    draftKey,
    isWedding,
    weddingDetails,
    weddingPortrait,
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
    password,
    usePasswordLock,
    useCustomSlug,
    customSlugInput,
    customerEmail,
    proposalQuestion,
    proposalNote,
    voiceNoteUrl,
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
        if (isWeddingTemplate(w.template) && w.extraData) {
          loadWeddingDetails(w.extraData);
          setWeddingPortrait(w.extraData.weddingPortrait ?? "");
        }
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
        if (w.extraData?.proposalNote)
          setProposalNote(w.extraData.proposalNote);
        if (w.extraData?.voiceNoteUrl)
          setVoiceNoteUrl(w.extraData.voiceNoteUrl);
        if (w.extraData?.birthdayAge) setBirthdayAge(w.extraData.birthdayAge);
        if (w.extraData?.birthdayWishes)
          setBirthdayWishes(w.extraData.birthdayWishes);
        if (w.extraData?.milestones) setMilestones(w.extraData.milestones);
        if (w.extraData?.reasons) setReasons(w.extraData.reasons);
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
  }, [editSlugParam, editTokenParam, loadWeddingDetails]);

  const goToStep = (nextStep: number) => {
    setError(null);
    setStep(nextStep);
    setTimeout(() => {
      stepHeadingRef.current?.focus();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 50);
  };

  const handleNext = () => {
    if (step === 1) {
      trackEvent("create_start", { template });
    }
    if (step === 2) {
      if (isTempleStudio && (!specialDate || !weddingVenue.trim() || !weddingCity.trim())) {
        setError("Please add the wedding date, venue and city.");
        return;
      }
      if (isTempleStudio && rsvpPhone.trim() && !/^\d{10,15}$/.test(rsvpPhone.replace(/\D/g, ""))) {
        setError("Enter a WhatsApp number with country code, or leave the RSVP field blank.");
        return;
      }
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

    const fileArray = Array.from(files)
      .filter((f) => f.type.startsWith("image/"))
      .slice(0, remaining);
    if (fileArray.length === 0) return;

    setUploadingCount(fileArray.length);
    try {
      const optimizedFiles = await Promise.all(
        fileArray.map((file) => convertImageToWebp(file))
      );
      const localUrls = optimizedFiles.map((webpFile) => {
        const previewUrl = URL.createObjectURL(webpFile);
        pendingPhotoFilesRef.current.set(previewUrl, webpFile);
        return previewUrl;
      });
      setPhotos((prev) =>
        [...prev, ...localUrls].slice(0, selectedPlan.maxPhotos)
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not process selected photos."
      );
    } finally {
      setUploadingCount(0);
      setUploadProgress(0);
    }
  };

  const stopRecording = () => {
    if (recordTimerRef.current) {
      clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== "inactive"
    ) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    setVoiceError("");
    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setVoiceError(
        "Microphone recording is not supported in this browser."
      );
      return;
    }

    if (pendingVoicePreviewUrl) {
      URL.revokeObjectURL(pendingVoicePreviewUrl);
      setPendingVoicePreviewUrl("");
      setPendingVoiceBlob(null);
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, {
          type: recorder.mimeType || "audio/webm",
        });
        if (blob.size < 500) {
          setVoiceError("Recording was too short. Please try again.");
          return;
        }
        const previewUrl = URL.createObjectURL(blob);
        setPendingVoiceBlob(blob);
        setPendingVoicePreviewUrl(previewUrl);
      };

      recorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);
      recordTimerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev >= 59) {
            stopRecording();
            return 60;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setVoiceError(
        "Could not access microphone. Please allow microphone permission in your browser."
      );
    }
  };

  const discardPendingVoice = () => {
    if (pendingVoicePreviewUrl) {
      URL.revokeObjectURL(pendingVoicePreviewUrl);
    }
    setPendingVoicePreviewUrl("");
    setPendingVoiceBlob(null);
    setVoiceError("");
  };

  const confirmUseVoiceNote = () => {
    if (!pendingVoiceBlob || !pendingVoicePreviewUrl) return;
    setVoiceError("");
    if (voiceNoteUrl.startsWith("blob:")) {
      URL.revokeObjectURL(voiceNoteUrl);
    }
    confirmedVoiceBlobRef.current = pendingVoiceBlob;
    setVoiceNoteUrl(pendingVoicePreviewUrl);
    setPendingVoicePreviewUrl("");
    setPendingVoiceBlob(null);
  };

  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    const isAudio =
      file.type.startsWith("audio/") ||
      /\.(mp3|wav|m4a|ogg|aac|webm)$/i.test(file.name);
    if (!isAudio) {
      setVoiceError("Please upload a valid audio file (MP3, WAV, M4A, OGG, or AAC).");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setVoiceError("Audio file must be 15 MB or smaller.");
      return;
    }

    setVoiceError("");
    if (pendingVoicePreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(pendingVoicePreviewUrl);
    }
    if (voiceNoteUrl.startsWith("blob:")) {
      URL.revokeObjectURL(voiceNoteUrl);
    }
    setPendingVoicePreviewUrl("");
    setPendingVoiceBlob(null);
    confirmedVoiceBlobRef.current = file;
    setVoiceNoteUrl(URL.createObjectURL(file));
  };

  const uploadPendingAssetsInParallel = async (): Promise<{
    uploadedPhotos: string[];
    uploadedVoiceUrl: string;
    uploadedPortraitUrl: string;
  }> => {
    const hasPendingPhotos = photos.some((u) =>
      pendingPhotoFilesRef.current.has(u)
    );
    const hasPendingVoice = Boolean(confirmedVoiceBlobRef.current);
    const hasPendingPortrait = Boolean(pendingPortraitFileRef.current);

    if (
      (hasPendingPhotos || hasPendingVoice || hasPendingPortrait) &&
      !isCloudinaryConfigured()
    ) {
      throw new Error(
        "Cloudinary is not configured in .env.local. Configure NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET."
      );
    }

    const photoPromises = photos.map(async (url) => {
      const pendingFile = pendingPhotoFilesRef.current.get(url);
      if (!pendingFile) return url;
      const res = await uploadToCloudinary(pendingFile);
      pendingPhotoFilesRef.current.delete(url);
      URL.revokeObjectURL(url);
      return res.url;
    });

    const voicePromise = (async () => {
      const pendingBlob = confirmedVoiceBlobRef.current;
      if (!pendingBlob) return voiceNoteUrl.trim();
      const res = await uploadAudioToCloudinary(pendingBlob);
      if (voiceNoteUrl.startsWith("blob:")) {
        URL.revokeObjectURL(voiceNoteUrl);
      }
      confirmedVoiceBlobRef.current = null;
      return res.url;
    })();

    const portraitPromise = (async () => {
      const pendingFile = pendingPortraitFileRef.current;
      if (!pendingFile) return weddingPortrait.trim();
      const res = await uploadToCloudinary(pendingFile);
      if (weddingPortrait.startsWith("blob:")) {
        URL.revokeObjectURL(weddingPortrait);
      }
      pendingPortraitFileRef.current = null;
      return res.url;
    })();

    const [uploadedPhotos, uploadedVoiceUrl, uploadedPortraitUrl] =
      await Promise.all([
        Promise.all(photoPromises),
        voicePromise,
        portraitPromise,
      ]);

    setPhotos(uploadedPhotos);
    setVoiceNoteUrl(uploadedVoiceUrl);
    setWeddingPortrait(uploadedPortraitUrl);

    return { uploadedPhotos, uploadedVoiceUrl, uploadedPortraitUrl };
  };

  const addSamplePhotos = () => {
    const samples = [
      "/images/demo/couple-cafe.webp",
      "/images/demo/couple-roses.webp",
      "/images/demo/couple-sunset.webp",
    ];
    setPhotos((prev) =>
      Array.from(new Set([...prev, ...samples])).slice(0, selectedPlan.maxPhotos)
    );
    setError(null);
  };

  const finalizeWebsiteCreation = async (paymentPayload: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
    mockMode: boolean;
    freeOrder?: boolean;
  }) => {
    const { uploadedPhotos, uploadedVoiceUrl, uploadedPortraitUrl } =
      await uploadPendingAssetsInParallel();

    const verifyRes = await fetch("/api/razorpay/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...paymentPayload,
        couponCode: appliedCoupon?.code || undefined,
        freeOrder: Boolean(paymentPayload.freeOrder),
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
          photos: uploadedPhotos,
          customSlug: hasValidCustomSlug ? cleanCustomSlug : "",
          password: password.trim() || null,
          email: customerEmail.trim(),
          extraData: {
            ...(uploadedVoiceUrl ? { voiceNoteUrl: uploadedVoiceUrl } : {}),
            ...(template === "proposal"
              ? {
                  proposalQuestion: proposalQuestion.trim(),
                  proposalNote: proposalNote.trim(),
                }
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
            ...(isWedding
              ? {
                  ...weddingDetails,
                  ...(uploadedPortraitUrl
                    ? { weddingPortrait: uploadedPortraitUrl }
                    : {}),
                  weddingEvents: weddingEvents.filter((ev) => ev.title.trim()),
                }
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
    trackEvent("payment_success", {
      template,
      amount: pricing.total,
      currency: "INR",
      slug: data.slug,
    });
    if (data.editToken) {
      setEditToken(data.editToken);
    }
    setEmailSent(Boolean(data.emailSent));
    setIsEditingCreated(false);
    try {
      localStorage.removeItem(draftKey);
    } catch {
      // ignore
    }
  };

  const handleSaveCreatedEdits = async () => {
    if (!createdSlug || !editToken) return;
    setError(null);
    setIsSavingEdit(true);

    try {
      const { uploadedPhotos, uploadedVoiceUrl, uploadedPortraitUrl } =
        await uploadPendingAssetsInParallel();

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
        photos: uploadedPhotos,
        music: "none",
        password:
          selectedPlan.isPremium && password.trim() ? password.trim() : null,
        extraData: {
          ...(uploadedVoiceUrl ? { voiceNoteUrl: uploadedVoiceUrl } : {}),
          ...(template === "proposal"
            ? {
                proposalQuestion: proposalQuestion.trim(),
                proposalNote: proposalNote.trim(),
              }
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
          ...(isWedding
            ? {
                ...weddingDetails,
                ...(uploadedPortraitUrl
                  ? { weddingPortrait: uploadedPortraitUrl }
                  : {}),
                weddingEvents: weddingEvents.filter((ev) => ev.title.trim()),
              }
            : {}),
          ...(template === "reasons"
            ? { reasons: reasons.map((r) => r.trim()).filter(Boolean) }
            : {}),
          ...(photoNotes.some((n) => n.trim())
            ? { photoNotes: photoNotes.map((n) => n.trim()) }
            : {}),
        },
      };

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
    trackEvent("checkout_initiated", {
      template,
      amount: pricing.total,
      currency: "INR",
    });

    try {
      const orderRes = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          template,
          customSlug: hasValidCustomSlug ? cleanCustomSlug : "",
          hasPassword,
          photoCount: photos.length,
          couponCode: appliedCoupon?.code || undefined,
        }),
      });

      const orderData = await safeJson(orderRes);
      if (!orderRes.ok) {
        throw new Error(orderData.error || "Could not create payment order.");
      }

      if (orderData.freeOrder || orderData.mockMode) {
        // 100% discount coupon (₹0) or test mode when Razorpay keys are not configured
        await finalizeWebsiteCreation({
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
        className="mx-auto max-w-2xl rounded-3xl border border-[#E6D7CC] bg-white p-6 text-center shadow-2xl shadow-[#4E1818]/10 sm:p-10"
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

        <KeepsakeQrCard
          slug={createdSlug}
          fullUrl={fullUrl}
          partnerName={partnerName}
          senderName={senderName}
          message={message}
          photos={photos}
          bookNote={template === "proposal" ? proposalNote : undefined}
          headingTop={
            template === "proposal"
              ? "Will You Marry Me?"
              : TEMPLATES.find((t) => t.id === template)?.name
          }
        />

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

  const focusFieldById = (fieldId: string) => {
    setTimeout(() => {
      const el = document.getElementById(fieldId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        if ("focus" in el && typeof el.focus === "function") {
          el.focus();
        }
      }
    }, 120);
  };

  const handleJumpFromPreview = (section: GatewayEditSection) => {
    setIsMobileStudioOpen(false);
    if (section === "gallery") {
      goToStep(3);
      return;
    }
    if (section === "voice") {
      goToStep(4);
      return;
    }
    if (step !== 2) {
      goToStep(2);
    }
    const idMap: Record<
      Exclude<GatewayEditSection, "gallery" | "voice">,
      string
    > = {
      names: "sender-name",
      message: "love-message",
      couple: "groom-parents",
      events: isBirthdayStudio
        ? "birthday-wishes-section"
        : isTimelineStudio
          ? "timeline-milestones-section"
          : "wedding-events-section",
      venue: "wedding-venue",
      rsvp: "wedding-rsvp",
    };
    focusFieldById(idMap[section]);
  };

  const livePreviewWebsite: WebsiteData = {
    slug: "preview",
    template,
    plan,
    names: {
      sender: (senderName || "").trim() || studioDemo.names.sender,
      partner: (partnerName || "").trim() || studioDemo.names.partner,
    },
    message: (message || "").trim() || studioDemo.message,
    specialDate: specialDate
      ? `${specialDate}|${(specialDayType || "").trim() || (isBirthdayStudio ? "Birthday" : "Shubh Vivah")}`
      : isTempleStudio ? "" : studioDemo.specialDate,
    photos: photos.length || isTempleStudio ? photos : studioDemo.photos,
    music: "none",
    password: null,
    extraData: {
      ...((voiceNoteUrl || "").trim() ? { voiceNoteUrl: (voiceNoteUrl || "").trim() } : {}),
      ...(isBirthdayStudio
        ? {
            birthdayAge: (birthdayAge || "").trim(),
            birthdayWishes: birthdayWishes.filter((w) => (w?.label || "").trim()),
          }
        : isTimelineStudio
          ? {
              milestones: milestones.filter((m) => (m?.title || "").trim()),
            }
          : isProposalStudio
            ? {
                proposalQuestion: (proposalQuestion || "").trim(),
                proposalNote: (proposalNote || "").trim(),
              }
            : isReasonsStudio
              ? {
                  reasons: reasons.filter((r) => (r || "").trim()),
                }
              : {
            ...weddingDetails,
            ...((weddingPortrait || "").trim()
              ? { weddingPortrait: (weddingPortrait || "").trim() }
              : {}),
            weddingEvents: weddingEvents.filter((ev) => (ev?.title || "").trim()),
          }),
      ...(photoNotes.some((n) => (n || "").trim())
        ? { photoNotes: photoNotes.map((n) => (n || "").trim()) }
        : {}),
    },
    views: 1,
    isPremium: pricing.total > BASE_PRICE,
    amount: pricing.total,
    paymentId: "preview",
    orderId: "preview",
    paymentStatus: "paid",
    createdAt: new Date().toISOString(),
  };

  livePreviewWebsiteRef.current = livePreviewWebsite;
  handleJumpFromPreviewRef.current = handleJumpFromPreview;

  const LAPTOP_VIEWPORT_WIDTH = 1280;
  const LAPTOP_VIEWPORT_HEIGHT = 760;
  const laptopScale =
    studioStageSize.width > 0
      ? Math.min(
          1,
          studioStageSize.width / LAPTOP_VIEWPORT_WIDTH,
          studioStageSize.height / LAPTOP_VIEWPORT_HEIGHT
        )
      : 0.6;
  const laptopBoxWidth = Math.round(LAPTOP_VIEWPORT_WIDTH * laptopScale);
  const laptopBoxHeight = Math.round(LAPTOP_VIEWPORT_HEIGHT * laptopScale);

  return (
    <div
      className={
        isSideBySide
          ? "mx-auto max-w-[1440px] lg:grid lg:grid-cols-12 lg:items-start lg:gap-7"
          : "mx-auto max-w-3xl"
      }
    >
      <div className={isSideBySide ? "lg:col-span-5" : undefined}>
      {/* Progress Bar */}
      <nav aria-label="Creation progress" className="mb-6 pt-2 sm:mb-8">
        <div className="relative mx-auto max-w-2xl px-2">
          {/* Background track connecting step 1 to step 5 */}
          <div
            aria-hidden="true"
            className="absolute left-[10%] right-[10%] top-[18px] h-[2px] rounded-full bg-[#EADCD2]"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#7A1830] via-[#9B2240] to-[#D4AF37] transition-all duration-500 ease-out"
              style={{
                width: `${((step - 1) / (STEPS.length - 1)) * 100}%`,
              }}
            />
          </div>

          <ol className="relative z-10 grid grid-cols-5 gap-1 sm:gap-2">
            {STEPS.map((label, idx) => {
              const num = idx + 1;
              const isCurrent = step === num;
              const isDone = step > num;
              const canJump = num < step || (isEditingCreated && num <= 4);
              return (
                <li
                  key={label}
                  aria-current={isCurrent ? "step" : undefined}
                  className="flex flex-col items-center text-center"
                >
                  <button
                    type="button"
                    onClick={() => canJump && goToStep(num)}
                    disabled={!isEditingCreated && num > step}
                    className={`flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                      isCurrent
                        ? "scale-105 border border-[#D4AF37]/70 bg-gradient-romantic text-[#FAF6F0] shadow-md shadow-[#4E1818]/25 ring-4 ring-[#D4AF37]/20"
                        : isDone
                        ? "bg-[#7A1830] text-[#FAF6F0] shadow-xs hover:scale-105 hover:ring-4 hover:ring-[#7A1830]/15"
                        : "border border-[#DFCFC3] bg-[#FFFDF9] text-[#4E1818]/45"
                    }`}
                  >
                    {isDone ? <Check className="h-4 w-4 stroke-[2.5]" /> : num}
                  </button>
                  <span
                    className={`mt-2 hidden text-[11px] tracking-wide transition-colors sm:block ${
                      isCurrent
                        ? "font-bold text-[#7A1830]"
                        : isDone
                        ? "font-semibold text-[#4E1818]/80"
                        : "font-medium text-[#2A1118]/45"
                    }`}
                  >
                    {label}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="mt-3 flex justify-center sm:hidden">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D3C5] bg-white/90 px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#7A1830] shadow-xs">
            <span className="h-1.5 w-1.5 rounded-full bg-[#D4AF37]" />
            Step {step} of {STEPS.length} • {STEPS[step - 1]}
          </span>
        </div>
      </nav>

      {/* Wizard Card */}
      <div className="rounded-3xl border border-[#E8DAD0] bg-white p-6 shadow-xl shadow-[#4E1818]/5 sm:p-10">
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
                className="font-serif text-2xl font-bold text-[#2A1118] outline-none sm:text-3xl"
              >
                Step 1: Choose a Template
              </h1>
              <p className="mt-1 text-sm text-[#2A1118]/70">
                Pick the vibe that fits your surprise best.
              </p>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {TEMPLATES.map((tpl) => {
                  const active = template === tpl.id;
                  return (
                    <div
                      key={tpl.id}
                      onClick={() => setTemplate(tpl.id)}
                      className={`group flex cursor-pointer flex-col overflow-hidden rounded-3xl border-2 text-left transition-all ${
                        active
                          ? "border-[#7A1830] bg-[#FAF6F0] shadow-xl shadow-[#4E1818]/15 ring-2 ring-[#7A1830]/20"
                          : "border-[#E8DAD0] bg-white shadow-md shadow-[#4E1818]/5 hover:-translate-y-0.5 hover:border-[#DFCFC3]"
                      }`}
                    >
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#F5EFE6]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={tpl.previewImage}
                          alt={tpl.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
                        <span className="absolute left-3.5 top-3.5 rounded-full bg-[#FAF6F0]/95 px-2.5 py-0.5 text-[11px] font-bold text-[#5E1423] shadow-sm">
                          {tpl.badge}
                        </span>
                        {active && (
                          <span className="absolute right-3.5 top-3.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#7A1830] text-[#FAF6F0] shadow-md ring-2 ring-white">
                            <Check className="h-3.5 w-3.5" />
                          </span>
                        )}
                        <div className="absolute bottom-3 left-3.5 right-3.5 text-white">
                          <h2 className="font-serif text-lg font-bold leading-snug">
                            {tpl.name}
                          </h2>
                          <p className="text-[11px] text-white/85">
                            {tpl.tagline}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <p className="line-clamp-2 text-xs leading-relaxed text-[#2A1118]/75">
                          {tpl.description}
                        </p>
                        <div className="mt-3.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openDemoPreview(tpl.id);
                            }}
                            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-full border border-[#DFCFC3] bg-white px-3 py-1.5 text-xs font-semibold text-[#4E1818] transition-colors hover:bg-[#F1E6DB]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Preview Demo
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setTemplate(tpl.id);
                            }}
                            className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                              active
                                ? "bg-[#7A1830] text-[#FAF6F0]"
                                : "bg-[#FAF6F0] text-[#4E1818] hover:bg-[#F1E6DB]"
                            }`}
                          >
                            {active ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                Selected
                              </>
                            ) : (
                              "Select"
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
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
                {isWedding
                  ? `Step 2: ${weddingTitle} Details`
                  : "Step 2: Personalize Your Message"}
              </h1>
              <p className="mt-1 text-sm text-rose-950/70">
                {isWedding
                  ? "Replace the sample names, venue, dates and family details with your own."
                  : "Tell us who this surprise is for and write from the heart."}
              </p>

              <div className="mt-6 space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="sender-name"
                      className="mb-1.5 block text-sm font-semibold text-rose-950"
                    >
                      {isWedding ? "Groom's Name" : "Your Name"}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="sender-name"
                      type="text"
                      required
                      enterKeyHint="next"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder={isWedding ? "e.g. Arjun" : "e.g. Aarav"}
                      className="min-h-[48px] w-full rounded-xl border border-rose-200 bg-rose-50/30 px-4 text-rose-950 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="partner-name"
                      className="mb-1.5 block text-sm font-semibold text-rose-950"
                    >
                      {isWedding ? "Bride's Name" : "Partner's Name"}{" "}
                      <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="partner-name"
                      type="text"
                      required
                      enterKeyHint="next"
                      value={partnerName}
                      onChange={(e) => setPartnerName(e.target.value)}
                      placeholder={isWedding ? "e.g. Kavya" : "e.g. Priya"}
                      className="min-h-[48px] w-full rounded-xl border border-rose-200 bg-rose-50/30 px-4 text-rose-950 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
                    />
                  </div>
                </div>

                <div className="grid items-end gap-4 sm:grid-cols-2">
                  <div className="min-w-0">
                    <label
                      htmlFor="special-date"
                      className="mb-1.5 block text-sm font-semibold text-rose-950"
                    >
                      {isWedding ? "Wedding Date" : "Special Date"}
                    </label>
                    <input
                      id="special-date"
                      type="date"
                      value={specialDate}
                      onChange={(e) => changeWeddingDate(e.target.value)}
                      className="block min-h-[48px] w-full min-w-0 max-w-full appearance-none rounded-xl border border-rose-200 bg-rose-50/30 px-3.5 text-rose-950 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200 sm:px-4"
                    />
                  </div>

                  {isWedding && (
                    <div className="min-w-0">
                      <label
                        htmlFor="wedding-time"
                        className="mb-1.5 block text-sm font-semibold text-rose-950"
                      >
                        Wedding Time (Muhurat)
                      </label>
                      <input
                        id="wedding-time"
                        type="time"
                        value={weddingTime}
                        onChange={(e) => {
                          const next = e.target.value;
                          if (isTempleStudio) {
                            setWeddingEvents(events => events.map(event =>
                              event.title === "Shubh Vivah" && event.time === weddingTime
                                ? { ...event, time: next } : event
                            ));
                          }
                          setWeddingTime(next);
                        }}
                        className="block min-h-[48px] w-full min-w-0 max-w-full appearance-none rounded-xl border border-rose-200 bg-rose-50/30 px-3.5 text-rose-950 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200 sm:px-4"
                      />
                    </div>
                  )}

                  <div className={isWedding ? "min-w-0 sm:col-span-2" : "min-w-0"}>
                    <label
                      htmlFor="special-day-type"
                      className="mb-1.5 block text-sm font-semibold text-rose-950"
                    >
                      {isWedding
                        ? "Ceremony Occasion"
                        : "Which Day Is This?"}
                    </label>
                    <input
                      id="special-day-type"
                      type="text"
                      value={specialDayType}
                      onChange={(e) => setSpecialDayType(e.target.value)}
                      placeholder={
                        isWedding
                          ? "e.g. Shubh Vivah, Nikah, Reception"
                          : "e.g. Our Anniversary, First Met, Birthday"
                      }
                      className="min-h-[48px] w-full rounded-xl border border-rose-200 bg-rose-50/30 px-4 text-rose-950 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(isWedding
                    ? [
                        "Shubh Vivah",
                        "Wedding Ceremony",
                        "Nikah",
                        "Engagement",
                        "Grand Reception",
                      ]
                    : [
                        "Our Anniversary",
                        "First Met",
                        "Her Birthday",
                        "Proposal Day",
                        "First Date",
                      ]
                  ).map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => setSpecialDayType(tag)}
                      className={`rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        specialDayType === tag
                          ? isWedding
                            ? "bg-[#4E1818] text-[#FAF6F0]"
                            : "bg-rose-500 text-white"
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
                    {isWedding
                      ? "Wedding Invitation Note"
                      : "Your Love Message"}{" "}
                    <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    id="love-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      isWedding
                        ? "With joy in our hearts and the blessings of our elders, we warmly invite you to grace our wedding celebrations..."
                        : "Write something unforgettable..."
                    }
                    className="w-full rounded-xl border border-rose-200 bg-rose-50/30 p-4 text-rose-950 outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-200"
                  />
                </div>

                {/* Template-Specific Fields */}
                {isWedding && (
                  <div className="space-y-4 border-t border-rose-100 pt-5">
                    <p className="text-sm font-bold text-[#4E1818]">
                      {weddingTitle} Invitation Details
                    </p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="wedding-venue"
                          className="mb-1 block text-xs font-semibold text-[#2A1118]"
                        >
                          Wedding Venue
                        </label>
                        <input
                          id="wedding-venue"
                          type="text"
                          value={weddingVenue}
                          onChange={(e) => {
                            const next = e.target.value;
                            if (isTempleStudio) {
                              setWeddingEvents(events => events.map(event =>
                                event.title === "Shubh Vivah" && event.venue === weddingVenue
                                  ? { ...event, venue: next } : event
                              ));
                            }
                            setWeddingVenue(next);
                          }}
                          placeholder={isTempleStudio ? "e.g. Mandakini Courtyard" : "e.g. The Taj Lake Palace"}
                          className="min-h-[44px] w-full rounded-xl border border-amber-200 bg-white px-3.5 text-sm text-[#2A1118] outline-none focus:border-[#7A1830]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="wedding-city"
                          className="mb-1 block text-xs font-semibold text-[#2A1118]"
                        >
                          City / State
                        </label>
                        <input
                          id="wedding-city"
                          type="text"
                          value={weddingCity}
                          onChange={(e) => setWeddingCity(e.target.value)}
                          placeholder={isTempleStudio ? "e.g. Kedarnath, Uttarakhand" : "e.g. Udaipur, Rajasthan"}
                          className="min-h-[44px] w-full rounded-xl border border-amber-200 bg-white px-3.5 text-sm text-[#2A1118] outline-none focus:border-[#7A1830]"
                        />
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="wedding-blessing"
                          className="mb-1 block text-xs font-semibold text-[#2A1118]"
                        >
                          Family Blessing Line
                        </label>
                        <input
                          id="wedding-blessing"
                          type="text"
                          value={weddingBlessing}
                          onChange={(e) => setWeddingBlessing(e.target.value)}
                          placeholder="With the blessings of our elders"
                          className="min-h-[44px] w-full rounded-xl border border-amber-200 bg-white px-3.5 text-sm text-[#2A1118] outline-none focus:border-[#7A1830]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="wedding-rsvp"
                          className="mb-1 block text-xs font-semibold text-[#2A1118]"
                        >
                          WhatsApp RSVP Number (Optional)
                        </label>
                        <input
                          id="wedding-rsvp"
                          type="text"
                          value={rsvpPhone}
                          onChange={(e) => setRsvpPhone(e.target.value)}
                          placeholder="e.g. 919876543210"
                          className="min-h-[44px] w-full rounded-xl border border-amber-200 bg-white px-3.5 text-sm text-[#2A1118] outline-none focus:border-[#7A1830]"
                        />
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="groom-parents"
                          className="mb-1 block text-xs font-semibold text-[#2A1118]"
                        >
                          Groom&apos;s Parents
                        </label>
                        <input
                          id="groom-parents"
                          type="text"
                          value={groomParents}
                          onChange={(e) => setGroomParents(e.target.value)}
                          placeholder="S/o Smt. & Shri ..."
                          className="min-h-[44px] w-full rounded-xl border border-amber-200 bg-white px-3.5 text-sm text-[#2A1118] outline-none focus:border-[#7A1830]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="bride-parents"
                          className="mb-1 block text-xs font-semibold text-[#2A1118]"
                        >
                          Bride&apos;s Parents
                        </label>
                        <input
                          id="bride-parents"
                          type="text"
                          value={brideParents}
                          onChange={(e) => setBrideParents(e.target.value)}
                          placeholder="D/o Smt. & Shri ..."
                          className="min-h-[44px] w-full rounded-xl border border-amber-200 bg-white px-3.5 text-sm text-[#2A1118] outline-none focus:border-[#7A1830]"
                        />
                      </div>
                    </div>
                      <div className={template !== "royal-gateway" ? "grid gap-3 sm:grid-cols-2" : ""}>
                        <div>
                          <label
                            htmlFor="wedding-address"
                            className="mb-1 block text-xs font-semibold text-[#2A1118]"
                          >
                            Full Venue Address (For Map)
                          </label>
                          <input
                            id="wedding-address"
                            type="text"
                            value={weddingAddress}
                            onChange={(e) => setWeddingAddress(e.target.value)}
                            placeholder="Full street address & landmark"
                            className="min-h-[44px] w-full rounded-xl border border-amber-200 bg-white px-3.5 text-sm text-[#2A1118] outline-none focus:border-[#7A1830]"
                          />
                        </div>
                        {template !== "royal-gateway" && (
                          <div>
                            <label
                              htmlFor="wedding-travel"
                              className="mb-1 block text-xs font-semibold text-[#2A1118]"
                            >
                              Travel / Airport / Station Note
                            </label>
                            <input
                              id="wedding-travel"
                              type="text"
                              value={travelNote}
                              onChange={(e) => setTravelNote(e.target.value)}
                              placeholder="Nearest airport & railway station"
                              className="min-h-[44px] w-full rounded-xl border border-amber-200 bg-white px-3.5 text-sm text-[#2A1118] outline-none focus:border-[#7A1830]"
                            />
                          </div>
                        )}
                      </div>
                    <div>
                      <label
                        htmlFor="wedding-map-url"
                        className="mb-1 block text-xs font-semibold text-[#2A1118]"
                      >
                        Google Maps Exact Link (Optional)
                      </label>
                      <input
                        id="wedding-map-url"
                        type="url"
                        value={weddingMapUrl}
                        onChange={(e) => setWeddingMapUrl(e.target.value)}
                        placeholder="Paste Google Maps share link (e.g. https://maps.app.goo.gl/...)"
                        className="min-h-[44px] w-full rounded-xl border border-amber-200 bg-white px-3.5 text-sm text-[#2A1118] outline-none focus:border-[#7A1830]"
                      />
                    </div>

                    {/* Bride & Groom Portrait Upload (For Main Invite & QR Card) */}
                    <div className="rounded-xl border border-amber-200 bg-white p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={
                              weddingPortrait ||
                              (isRamMandir ? "/images/ram-mandir/temple.webp" : isTempleStudio ? "/images/kedarnath/sunrise-mobile.webp" : studioDemo.extraData?.weddingPortrait)
                            }
                            alt="Bride and Groom portrait preview"
                            className="h-14 w-14 rounded-full border-2 border-[#D4AF37]/70 object-cover"
                          />
                          <div>
                            <p className="text-xs font-bold text-[#4E1818]">
                              Bride &amp; Groom Portrait Photo
                            </p>
                            <p className="text-[11px] text-[#2A1118]/65">
                              Shown alongside your family blessings.
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <label className="cursor-pointer rounded-full border border-[#DFCFC3] bg-[#FAF6F0] px-3.5 py-1.5 text-xs font-bold text-[#4E1818] hover:bg-[#F1E6DB]">
                            {weddingPortrait ? "Change Photo" : "Upload Photo"}
                            <input
                              type="file"
                              accept="image/*"
                              onChange={handlePortraitUpload}
                              className="hidden"
                            />
                          </label>
                          {weddingPortrait && (
                            <button
                              type="button"
                              onClick={() => {
                                if (weddingPortrait.startsWith("blob:")) {
                                  URL.revokeObjectURL(weddingPortrait);
                                }
                                pendingPortraitFileRef.current = null;
                                setWeddingPortrait("");
                              }}
                              className="text-[11px] font-semibold text-rose-700 underline"
                            >
                              Reset
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Editable Ceremonies & Muhurat Schedule (Haldi, Mehendi, Sangeet, Pheras, Reception) */}
                    <div id="wedding-events-section" className="space-y-2.5 pt-1">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-[#4E1818]">
                          Ceremonies &amp; Muhurat Schedule (Haldi, Mehendi, Pheras, etc.)
                        </p>
                        {weddingEvents.length < 6 && (
                          <button
                            type="button"
                            onClick={() =>
                              setWeddingEvents((prev) => [
                                ...prev,
                                {
                                  title: "",
                                  date: "",
                                  time: "",
                                  venue: "",
                                  dressCode: "",
                                },
                              ])
                            }
                            className="rounded-full bg-[#4E1818] px-3 py-1 text-[11px] font-semibold text-[#FAF6F0] hover:bg-[#6E162B]"
                          >
                            + Add Ceremony
                          </button>
                        )}
                      </div>

                      {weddingEvents.map((ev, idx) => (
                        <div
                          key={idx}
                          className="space-y-2 rounded-xl border border-amber-200 bg-white p-3"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A5A2B]">
                              Function #{idx + 1}
                            </span>
                            {weddingEvents.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setWeddingEvents((prev) =>
                                    prev.filter((_, i) => i !== idx)
                                  )
                                }
                                className="text-[11px] font-semibold text-rose-700 hover:underline"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                          <div className="grid gap-2.5 sm:grid-cols-2">
                            <div>
                              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#7D5A44]">
                                Ceremony Name
                              </span>
                              <input
                                type="text"
                                value={ev.title}
                                onChange={(e) => {
                                  const next = [...weddingEvents];
                                  next[idx] = { ...next[idx], title: e.target.value };
                                  setWeddingEvents(next);
                                }}
                                placeholder="e.g. Haldi & Chooda"
                                className="min-h-[40px] w-full rounded-lg border border-amber-200 bg-[#FAF6F0]/40 px-3 text-xs text-[#2A1118] outline-none focus:border-[#7A1830]"
                              />
                            </div>
                            <div>
                              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#7D5A44]">
                                Date
                              </span>
                              <input
                                type="text"
                                value={ev.date}
                                onChange={(e) => {
                                  const next = [...weddingEvents];
                                  next[idx] = { ...next[idx], date: e.target.value };
                                  setWeddingEvents(next);
                                }}
                                placeholder="e.g. 17 Feb 2027 • Morning"
                                className="min-h-[40px] w-full rounded-lg border border-amber-200 bg-[#FAF6F0]/40 px-3 text-xs text-[#2A1118] outline-none focus:border-[#7A1830]"
                              />
                            </div>
                            <div className="min-w-0">
                              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#7D5A44]">
                                Time / Muhurat
                              </span>
                              <input
                                type="time"
                                value={ev.time}
                                onChange={(e) => {
                                  const next = [...weddingEvents];
                                  next[idx] = { ...next[idx], time: e.target.value };
                                  setWeddingEvents(next);
                                }}
                                className="block min-h-[40px] w-full min-w-0 max-w-full appearance-none rounded-lg border border-amber-200 bg-[#FAF6F0]/40 px-3 text-xs text-[#2A1118] outline-none focus:border-[#7A1830]"
                              />
                            </div>
                            <div>
                              <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#7D5A44]">
                                Hall / Lawn
                              </span>
                              <input
                                type="text"
                                value={ev.venue}
                                onChange={(e) => {
                                  const next = [...weddingEvents];
                                  next[idx] = { ...next[idx], venue: e.target.value };
                                  setWeddingEvents(next);
                                }}
                                placeholder="e.g. Lily Pond Courtyard"
                                className="min-h-[40px] w-full rounded-lg border border-amber-200 bg-[#FAF6F0]/40 px-3 text-xs text-[#2A1118] outline-none focus:border-[#7A1830]"
                              />
                            </div>
                          </div>
                          <div>
                            <span className="mb-1 block text-[10px] font-semibold uppercase tracking-wide text-[#7D5A44]">
                              Dress Code (Optional)
                            </span>
                            <input
                              type="text"
                              value={ev.dressCode || ""}
                              onChange={(e) => {
                                const next = [...weddingEvents];
                                next[idx] = {
                                  ...next[idx],
                                  dressCode: e.target.value,
                                };
                                setWeddingEvents(next);
                              }}
                              placeholder="e.g. Shades of Marigold & Ivory"
                              className="min-h-[38px] w-full rounded-lg border border-amber-200 bg-[#FAF6F0]/40 px-3 text-xs text-[#2A1118] outline-none focus:border-[#7A1830]"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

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

                    <label
                      htmlFor="proposal-note"
                      className="mt-4 block text-sm font-bold text-rose-950"
                    >
                      Keepsake Book Note (Handwritten Script)
                    </label>
                    <p className="mb-2 mt-0.5 text-xs text-rose-950/65">
                      Printed on the right page of your open keepsake book
                      alongside 1–2 Polaroid photos.
                    </p>
                    <input
                      id="proposal-note"
                      type="text"
                      maxLength={100}
                      value={proposalNote}
                      onChange={(e) => setProposalNote(e.target.value)}
                      placeholder="My favourite part of that day was you."
                      className="min-h-[48px] w-full rounded-xl border border-rose-200 bg-white px-4 font-script text-lg text-rose-950 outline-none focus:border-rose-500"
                    />
                    <p className="mt-1.5 text-xs text-rose-950/65">
                      Preview:{" "}
                      <span className="font-script text-sm text-[#9E1E2B]">
                        For {partnerName.trim() || "Partner"},{" "}
                        {proposalNote.trim() ||
                          "My favourite part of that day was you."}{" "}
                        — {senderName.trim() || "You"}
                      </span>
                    </p>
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
                    <div id="birthday-wishes-section">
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
                  <div
                    id="timeline-milestones-section"
                    className="space-y-3 rounded-2xl border border-rose-200 bg-rose-50/40 p-4"
                  >
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                        4 Love Story Milestones
                      </p>
                      <p className="mt-0.5 text-xs text-rose-950/65">
                        Customize the 4 chapters of your journey—each has a
                        short title and a 1-line memory note.
                      </p>
                    </div>
                    {milestones.map((m, i) => {
                      const chapterThumb =
                        photos[i] ||
                        studioDemo.photos[i % Math.max(1, studioDemo.photos.length)];
                      return (
                        <div
                          key={i}
                          className="rounded-xl border border-rose-200/80 bg-white/80 p-3"
                        >
                          <div className="mb-2 flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2.5">
                              {chapterThumb && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={chapterThumb}
                                  alt={`Chapter ${i + 1} photo`}
                                  className="h-9 w-9 rounded-lg border border-rose-200 object-cover"
                                />
                              )}
                              <div>
                                <p className="text-[11px] font-bold text-rose-700">
                                  Chapter #{i + 1}
                                </p>
                                <p className="text-[10px] text-rose-950/60">
                                  Hangs on rope with Photo #{i + 1}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => goToStep(3)}
                              className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-700 transition hover:bg-rose-100"
                            >
                              Change Photo
                            </button>
                          </div>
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
                      );
                    })}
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
                photos are included in ₹
                {isWedding
                  ? WEDDING_BASE_PRICE
                  : BASE_PRICE}
                ; every extra{" "}
                {EXTRA_PHOTOS_PACK_SIZE} photos is +₹{EXTRA_PHOTOS_PACK_FEE}.
              </p>

              {pricing.extraPhotosFee > 0 && (
                <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-700">
                  Extra Photos Add-on: +{pricing.extraPhotosCount} photos (
                  {pricing.extraPhotoPacks} × {EXTRA_PHOTOS_PACK_SIZE}-pack) = +₹
                  {pricing.extraPhotosFee}
                </div>
              )}

              {template === "timeline" && (
                <div className="mt-4 rounded-2xl border border-rose-200 bg-rose-50/70 px-4 py-3 text-xs text-rose-900">
                  <span className="font-bold">How photos map to your story:</span>{" "}
                  Photos #1–#4 hang directly on your rope chapters (
                  {milestones
                    .slice(0, 4)
                    .map((m, i) => `#${i + 1} ${m.title || `Chapter ${i + 1}`}`)
                    .join(" • ")}
                  ), and all uploaded photos roll through your 35mm filmstrips.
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
                            {template === "timeline" && idx < 4 && (
                              <span className="absolute bottom-1.5 left-1.5 right-1.5 truncate rounded-md bg-[#12070B]/85 px-2 py-0.5 text-center text-[10px] font-bold text-[#F7DDA1] backdrop-blur-sm">
                                Ch. #{idx + 1}: {milestones[idx]?.title || `Chapter ${idx + 1}`}
                              </span>
                            )}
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
                {hasStudio
                  ? "Step 4: Personal Voice Note & Audio"
                  : "Step 4: Personal Voice Note & Lock"}
              </h1>
              <p className="mt-1 text-sm text-rose-950/70">
                {hasStudio
                  ? "Record a welcome voice message or upload an audio / song file (MP3, M4A, WAV)."
                  : "Record a sweet voice message in real time for your partner, listen to it, and optionally protect your page with a secret password."}
              </p>

              <div className="mt-6 space-y-6">
                {/* Personal Voice Note (Optional • Free) */}
                <div className="rounded-2xl border border-[#E6D7CC] bg-[#FAF6F0] p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#2A1118]">
                      <Mic className="h-4 w-4 text-[#7A1830]" />
                      Personal Voice Note (Optional)
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                      Included Free
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#2A1118]/70">
                    Record in your own voice (up to 60s) or upload an audio /
                    song file (MP3, M4A, WAV).
                  </p>

                  {voiceError && (
                    <p className="mt-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                      {voiceError}
                    </p>
                  )}

                  {voiceNoteUrl ? (
                    <div className="mt-4 space-y-3 rounded-xl border border-[#E5D7C6] bg-white p-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700">
                          <Check className="h-4 w-4" />
                          Voice Note Added to Your Page!
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            if (voiceNoteUrl.startsWith("blob:")) {
                              URL.revokeObjectURL(voiceNoteUrl);
                            }
                            confirmedVoiceBlobRef.current = null;
                            setVoiceNoteUrl("");
                          }}
                          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                      <audio
                        controls
                        src={voiceNoteUrl}
                        className="h-10 w-full"
                      />
                    </div>
                  ) : pendingVoicePreviewUrl ? (
                    <div className="mt-4 space-y-3 rounded-xl border border-[#DFCFC3] bg-white p-3.5">
                      <p className="text-xs font-bold text-[#4E1818]">
                        Listen to your recording before using it:
                      </p>
                      <audio
                        controls
                        src={pendingVoicePreviewUrl}
                        className="h-10 w-full"
                      />
                      <div className="flex flex-col gap-2 sm:flex-row">
                        <button
                          type="button"
                          onClick={confirmUseVoiceNote}
                          className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full bg-[#7A1830] px-5 py-2 text-xs font-bold text-[#FAF6F0] shadow-md transition-transform hover:scale-[1.01] sm:text-sm"
                        >
                          <Check className="h-4 w-4" />
                          Use This Voice Note
                        </button>
                        <button
                          type="button"
                          onClick={discardPendingVoice}
                          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border border-[#DFCFC3] bg-[#FAF6F0] px-5 py-2 text-xs font-bold text-[#4E1818] hover:bg-[#F1E6DB] sm:text-sm"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Re-record
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-2.5">
                      {!isRecording ? (
                        <div className="grid gap-2.5 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={startRecording}
                            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-[#7A1830] px-4 py-2.5 text-xs font-bold text-[#FAF6F0] shadow-md transition-transform hover:scale-[1.01] sm:text-sm"
                          >
                            <Mic className="h-4 w-4" />
                            Record Voice Note
                          </button>

                          <label className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#DFCFC3] bg-white px-4 py-2.5 text-xs font-bold text-[#4E1818] shadow-sm transition hover:bg-[#F7EFE6] sm:text-sm">
                            <Upload className="h-4 w-4 text-[#7A1830]" />
                            Upload Audio File
                            <input
                              type="file"
                              accept="audio/*,.mp3,.wav,.m4a,.ogg,.aac,.webm"
                              onChange={handleAudioFileUpload}
                              className="hidden"
                            />
                          </label>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={stopRecording}
                          className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-rose-600 px-5 py-2.5 text-xs font-bold text-white shadow-md animate-pulse sm:text-sm"
                        >
                          <Square className="h-3.5 w-3.5 fill-white" />
                          Stop Recording (0:
                          {recordingSeconds < 10
                            ? `0${recordingSeconds}`
                            : recordingSeconds}{" "}
                          / 1:00)
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Password Lock (+₹10 Add-on) */}
                {!hasStudio && (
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
                )}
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
                Step 5: Review &amp; Pay (Starts at ₹{pricing.basePrice})
              </h1>
              <p className="mt-1 text-sm text-rose-950/70">
                {isWedding
                  ? `${weddingTitle} Edition is ₹${WEDDING_BASE_PRICE} (includes crest, schedule, Maps & RSVP).`
                  : `Base surprise website is just ₹${BASE_PRICE}. Add optional ₹10 upgrades below.`}
              </p>

              {/* Customer Email at Top for Live Link & Edit/Delete Link */}
              <div className="mt-6 rounded-2xl border border-[#DFCFC3] bg-[#FAF6F0]/70 p-4">
                <label
                  htmlFor="customer-email"
                  className="block text-sm font-bold text-[#2A1118]"
                >
                  Your Email Address <span className="text-[#7A1830]">*</span>
                </label>
                <input
                  id="customer-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-2 min-h-[48px] w-full rounded-xl border border-[#DFCFC3] bg-white px-4 text-sm text-[#2A1118] outline-none focus:border-[#7A1830]"
                />
                <p className="mt-1.5 text-xs text-[#2A1118]/65">
                  Required to receive your Live Link and to edit or delete your
                  site anytime at /manage.
                </p>
              </div>

              {/* Base Plan Banner */}
              <div className="mt-4 flex items-center justify-between rounded-2xl border-2 border-[#7A1830] bg-[#FAF6F0] p-4 shadow-sm">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-rose-500">
                    {isWedding
                      ? `${weddingTitle} Invite Edition`
                      : "Base LoveLink Website"}
                  </span>
                  <p className="mt-0.5 text-xs text-rose-950/70">
                    {isWedding
                      ? "Wedding card • Ceremony schedule • WhatsApp RSVP & QR card"
                      : "All templates • Up to 20 photos • Instant link"}
                  </p>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-sm font-semibold text-rose-950/45 line-through">
                    {isWedding ? "₹499" : "₹99"}
                  </span>
                  <span className="text-2xl font-extrabold text-rose-950">
                    ₹{pricing.basePrice}
                  </span>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    {isWedding ? "60% OFF" : "50% OFF"}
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

              {/* Coupon Code */}
              <div className="mt-6 rounded-2xl border border-rose-100 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="coupon-code-input"
                    className="flex items-center gap-1.5 text-sm font-semibold text-rose-950"
                  >
                    <Tag className="h-4 w-4 text-rose-500" />
                    Have a Coupon Code?
                  </label>
                  {appliedCoupon && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                      <Check className="h-3 w-3" />
                      {appliedCoupon.code} applied
                    </span>
                  )}
                </div>

                <div className="mt-2.5 flex gap-2">
                  <input
                    id="coupon-code-input"
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value.toUpperCase());
                      if (couponError) setCouponError(null);
                    }}
                    disabled={Boolean(appliedCoupon) || couponLoading}
                    placeholder="Enter coupon code (e.g. LOVE10)"
                    className="w-full rounded-xl border border-rose-200 bg-rose-50/30 px-3.5 py-2.5 text-sm font-medium uppercase tracking-wider text-rose-950 placeholder:normal-case placeholder:tracking-normal placeholder:text-rose-400 focus:border-rose-400 focus:outline-none disabled:opacity-70"
                  />
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <X className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      disabled={couponLoading || !couponInput.trim()}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-rose-950 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-900 disabled:opacity-50"
                    >
                      {couponLoading ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        "Apply"
                      )}
                    </button>
                  )}
                </div>

                {couponError && (
                  <p className="mt-2 text-xs font-medium text-red-600">
                    {couponError}
                  </p>
                )}
                {appliedCoupon && (
                  <p className="mt-2 text-xs font-medium text-emerald-700">
                    {appliedCoupon.label} applied — you save ₹{appliedCoupon.discountAmount}!
                  </p>
                )}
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
                      {isWedding
                        ? `${weddingTitle} Invite (includes ${FREE_PHOTOS_LIMIT} photos)`
                        : `Base LoveLink (includes ${FREE_PHOTOS_LIMIT} photos)`}
                    </dt>
                    <dd className="flex items-center gap-1.5 font-semibold text-rose-950">
                      <span className="text-xs text-rose-950/45 line-through">
                        {isWedding ? "₹499" : "₹99"}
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
                  {appliedCoupon && (
                    <div className="flex justify-between text-emerald-700">
                      <dt>Coupon ({appliedCoupon.code})</dt>
                      <dd className="font-semibold">
                        −₹{appliedCoupon.discountAmount}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-rose-200/70 pt-2 text-base font-bold text-rose-950">
                    <dt>Total Payable</dt>
                    <dd>₹{finalTotal}</dd>
                  </div>
                </dl>
              </div>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-xs text-rose-950/55">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Secured by Razorpay • Instant link delivery
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sticky Bottom Navigation Bar */}
        <div className="sticky bottom-3 z-30 mt-8 flex items-center justify-between gap-1.5 rounded-2xl border border-[#E8DAD0] bg-white/95 px-2.5 py-2.5 shadow-[0_12px_32px_rgba(42,17,24,0.12)] backdrop-blur-md sm:gap-2.5 sm:px-5 sm:py-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => goToStep(step - 1)}
              className="inline-flex min-h-[42px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#DFCFC3] bg-white px-3 py-2 text-xs font-semibold text-[#4E1818] hover:bg-[#FAF6F0] sm:min-h-[48px] sm:gap-1.5 sm:px-5 sm:text-sm"
            >
              <ArrowLeft className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Back
            </button>
          ) : (
            <Link
              href="/"
              className="inline-flex min-h-[42px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#DFCFC3] bg-white px-3 py-2 text-xs font-semibold text-[#4E1818] hover:bg-[#FAF6F0] sm:min-h-[48px] sm:gap-1.5 sm:px-5 sm:text-sm"
            >
              <Home className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              Home
            </Link>
          )}

          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            {isSideBySide && (
              <button
                type="button"
                onClick={() => setIsMobileStudioOpen(true)}
                className="inline-flex min-h-[42px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#DFCFC3] bg-[#FAF6F0] px-3 py-2 text-xs font-bold text-[#4E1818] transition-colors hover:bg-[#F1E6DB] lg:hidden"
              >
                <Eye className="h-3.5 w-3.5" />
                Live View
              </button>
            )}
            {step >= 2 && !hasStudio && (
              <button
                type="button"
                onClick={openLivePreview}
                className="inline-flex min-h-[42px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-[#DFCFC3] bg-[#FAF6F0] px-3 py-2 text-xs font-bold text-[#4E1818] transition-colors hover:bg-[#F1E6DB] sm:min-h-[48px] sm:gap-1.5 sm:px-5 sm:text-sm"
              >
                <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span className="hidden sm:inline">Preview Your Build</span>
                <span className="sm:hidden">Preview</span>
              </button>
            )}

            {isEditingCreated ? (
              <button
                type="button"
                disabled={isSavingEdit}
                onClick={handleSaveCreatedEdits}
                className="inline-flex min-h-[42px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-romantic px-3.5 py-2 text-xs font-bold text-white shadow-md transition-transform hover:scale-[1.02] disabled:opacity-60 sm:min-h-[48px] sm:px-6 sm:text-sm"
              >
                {isSavingEdit ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin sm:h-4 sm:w-4" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            ) : step < 5 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[42px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#4E1818] px-3.5 py-2 text-xs font-semibold text-[#FAF6F0] shadow-md transition-transform hover:scale-[1.02] hover:bg-[#6E162B] sm:min-h-[48px] sm:gap-1.5 sm:px-6 sm:text-sm"
              >
                Continue
                <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isPaying}
                onClick={handleCheckout}
                className="inline-flex min-h-[42px] shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-gradient-romantic px-3.5 py-2 text-[11px] font-bold text-[#FAF6F0] shadow-lg shadow-[#4E1818]/25 transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 sm:min-h-[48px] sm:gap-1.5 sm:px-6 sm:text-sm"
              >
                {isPaying ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin sm:h-4 sm:w-4" />
                    Processing...
                  </>
                ) : finalTotal === 0 ? (
                  <>
                    <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="sm:hidden">Create Free (₹0)</span>
                    <span className="hidden sm:inline">
                      Create Free (₹0) &amp; Generate Link
                    </span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                    <span className="sm:hidden">Pay ₹{finalTotal}</span>
                    <span className="hidden sm:inline">
                      Pay ₹{finalTotal} &amp; Generate Link
                    </span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
      </div>

      {/* Wedding preview studio */}
      {isSideBySide && (
        <aside className="hidden lg:sticky lg:top-20 lg:col-span-7 lg:flex lg:h-[calc(100vh-6rem)] lg:flex-col">
          {/* Minimal Floating Toolbar */}
          <div className="mb-3 flex shrink-0 items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              <span className="text-xs font-medium text-[#6B5A4E]">
                Click any section on the preview to edit
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex rounded-full border border-[#E5D3B3] bg-[#FFFDF7]/90 p-0.5 text-[11px] font-semibold shadow-sm backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => setStudioViewport("desktop")}
                  className={`rounded-full px-3 py-1 transition ${
                    studioViewport === "desktop"
                      ? "bg-[#1A2E5A] text-[#FAF6EF] shadow-sm"
                      : "text-[#6B5A4E] hover:text-[#1A2E5A]"
                  }`}
                >
                  Laptop
                </button>
                <button
                  type="button"
                  onClick={() => setStudioViewport("mobile")}
                  className={`rounded-full px-3 py-1 transition ${
                    studioViewport === "mobile"
                      ? "bg-[#1A2E5A] text-[#FAF6EF] shadow-sm"
                      : "text-[#6B5A4E] hover:text-[#1A2E5A]"
                  }`}
                >
                  Mobile
                </button>
              </div>
              <button
                type="button"
                onClick={() => {
                  studioIframeRef.current?.contentWindow?.postMessage(
                    { type: "STUDIO_RESTART" },
                    window.location.origin
                  );
                }}
                title="Restart preview from the beginning"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E5D3B3] bg-[#FFFDF7]/90 px-3 py-1.5 text-[11px] font-semibold text-[#7E281B] shadow-sm backdrop-blur-sm transition hover:border-[#C9963B] hover:bg-[#FAF0DE] active:scale-95"
              >
                <RotateCcw className="h-3 w-3" />
                Restart
              </button>
            </div>
          </div>

          <div
            ref={studioStageRef}
            className="relative flex flex-1 items-center justify-center overflow-hidden"
          >
            {studioViewport === "desktop" ? (
              <div
                style={{
                  width: `${laptopBoxWidth}px`,
                  height: `${laptopBoxHeight}px`,
                }}
                className="relative shrink-0 overflow-hidden rounded-2xl border border-[#E5D3B3]/80 bg-[#FAF6EF] shadow-[0_24px_60px_-15px_rgba(62,36,24,0.16)]"
              >
                <iframe
                  ref={studioIframeRef}
                  src={`/preview/${template}`}
                  title={`${weddingTitle} Laptop Live Preview`}
                  onLoad={() => {
                    studioIframeRef.current?.contentWindow?.postMessage(
                      { type: "STUDIO_UPDATE", website: livePreviewWebsite },
                      window.location.origin
                    );
                  }}
                  style={{
                    width: `${LAPTOP_VIEWPORT_WIDTH}px`,
                    height: `${LAPTOP_VIEWPORT_HEIGHT}px`,
                    transform: `scale(${laptopScale})`,
                    transformOrigin: "top left",
                  }}
                  className="border-0 bg-[#FAF6EF]"
                />
              </div>
            ) : (
              <div className="relative h-full w-[390px] max-w-full overflow-hidden rounded-[2.25rem] border border-[#DFD1B8] bg-[#FAF6EF] shadow-[0_28px_70px_-15px_rgba(62,36,24,0.2)]">
                <iframe
                  ref={studioIframeRef}
                  src={`/preview/${template}`}
                  title={`${weddingTitle} Mobile Live Preview`}
                  onLoad={() => {
                    studioIframeRef.current?.contentWindow?.postMessage(
                      { type: "STUDIO_UPDATE", website: livePreviewWebsite },
                      window.location.origin
                    );
                  }}
                  className="h-full w-full border-0 bg-[#FAF6EF]"
                />
              </div>
            )}
          </div>
        </aside>
      )}

      {/* Mobile Full-Screen Real-Time Live Studio Drawer */}
      {isSideBySide && isMobileStudioOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[#FAF6EF] lg:hidden">
          <div className="flex shrink-0 items-center justify-between border-b border-[#E5D3B3] bg-[#FFFDF7] px-3 py-2.5 shadow-sm">
            <button
              type="button"
              onClick={() => setIsMobileStudioOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DFCFC3] bg-white px-3 py-1.5 text-xs font-bold text-[#4E1818]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Edit
            </button>
            <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#6B5A4E]">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              Tap any section to edit
            </span>
            <button
              type="button"
              onClick={() => {
                mobileStudioIframeRef.current?.contentWindow?.postMessage(
                  { type: "STUDIO_RESTART" },
                  window.location.origin
                );
              }}
              className="inline-flex items-center gap-1 rounded-full border border-[#E5D3B3] bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#7E281B]"
            >
              <RotateCcw className="h-3 w-3" />
              Restart
            </button>
          </div>
          <iframe
            ref={mobileStudioIframeRef}
            src={`/preview/${template}`}
            title={`${weddingTitle} Mobile Live Preview`}
            onLoad={() => {
              mobileStudioIframeRef.current?.contentWindow?.postMessage(
                { type: "STUDIO_UPDATE", website: livePreviewWebsite },
                window.location.origin
              );
            }}
            className="h-full w-full flex-1 border-0 bg-[#FAF6EF]"
          />
        </div>
      )}

      {/* Full Live Website Preview Dialog */}
      <dialog
        ref={previewDialogRef}
        aria-label="Preview your complete surprise website"
        onClose={() => setIsPreviewOpen(false)}
        onClick={(e) => {
          if (e.target === previewDialogRef.current) closeLivePreview();
        }}
        className="m-auto h-[92vh] w-[96vw] max-w-5xl overflow-hidden rounded-[2rem] border border-[#E6D7CC] bg-[#240614] p-0 shadow-2xl outline-none"
      >
        <div className="flex h-full flex-col">
          {/* Sticky Preview Top Bar */}
          <div className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#2b0718] px-3 py-2.5 text-white sm:gap-3 sm:px-6 sm:py-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-rose-200">
                <Eye className="h-3.5 w-3.5 shrink-0" />
                {previewDemoId ? "Demo" : "Preview"}
              </span>
              <span className="truncate text-xs font-medium text-white/85 sm:text-sm">
                {previewDemoId
                  ? TEMPLATES.find((t) => t.id === previewDemoId)?.name
                  : `${TEMPLATES.find((t) => t.id === template)?.name}${
                      partnerName.trim() ? ` • ${partnerName.trim()}` : ""
                    }`}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              {previewDemoId ? (
                <button
                  type="button"
                  onClick={() => {
                    const chosen = previewDemoId;
                    setTemplate(chosen);
                    closeLivePreview();
                    goToStep(2);
                  }}
                  className="whitespace-nowrap rounded-full bg-gradient-romantic px-3.5 py-2 text-xs font-bold text-[#FAF6F0] shadow-md outline-none transition-transform hover:scale-[1.02] sm:px-5 sm:text-sm"
                >
                  Use Template →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={closeLivePreview}
                  className="whitespace-nowrap rounded-full bg-gradient-romantic px-3.5 py-2 text-xs font-bold text-[#FAF6F0] shadow-md outline-none transition-transform hover:scale-[1.02] sm:px-5 sm:text-sm"
                >
                  {step === 5 ? "Checkout" : "Back to Build"}
                </button>
              )}
              <button
                type="button"
                onClick={closeLivePreview}
                aria-label="Close preview"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Real Interactive SurpriseRenderer */}
          <div className="relative flex-1 overflow-y-auto overscroll-contain">
            {isPreviewOpen &&
              (previewDemoId ? (
                (() => {
                  const demoMeta = TEMPLATES.find(
                    (t) => t.id === previewDemoId
                  );
                  const demoSite = demoMeta
                    ? DEMO_WEBSITES[demoMeta.demoSlug]
                    : null;
                  if (!demoSite || !demoMeta) return null;
                  return (
                    <SurpriseRenderer
                      key={demoMeta.demoSlug}
                      slug={demoMeta.demoSlug}
                      previewMode
                      initialWebsite={demoSite}
                    />
                  );
                })()
              ) : (
                <SurpriseRenderer
                  slug="preview"
                  previewMode
                  initialWebsite={
                  {
                    slug: "preview",
                    template,
                    plan,
                    names: {
                      sender: senderName.trim() || "You",
                      partner: partnerName.trim() || "Partner",
                    },
                    message:
                      message.trim() ||
                      "Every moment with you feels like my favourite memory.",
                    specialDate: specialDate
                      ? `${specialDate}|${specialDayType.trim() || "Special Day"}`
                      : "",
                    photos:
                      photos.length > 0
                        ? photos
                        : [
                            TEMPLATES.find((t) => t.id === template)
                              ?.previewImage ||
                              "/images/dreamy-sunset-love-story.webp",
                          ],
                    music: "none",
                    password: null,
                    extraData: {
                      ...(voiceNoteUrl.trim()
                        ? { voiceNoteUrl: voiceNoteUrl.trim() }
                        : {}),
                      ...(template === "proposal"
                        ? {
                            proposalQuestion:
                              proposalQuestion.trim() || "Will You Marry Me?",
                            proposalNote: proposalNote.trim(),
                          }
                        : {}),
                      ...(template === "birthday"
                        ? {
                            birthdayAge: birthdayAge.trim(),
                            birthdayWishes: birthdayWishes.filter((w) =>
                              w.label.trim()
                            ),
                          }
                        : {}),
                      ...(template === "timeline"
                        ? {
                            milestones: milestones.filter(
                              (m) => m.title.trim() || m.subtitle.trim()
                            ),
                          }
                        : {}),
                      ...(template === "reasons"
                        ? {
                            reasons: reasons.filter((r) => r.trim()),
                          }
                        : {}),
                      ...(isWedding
                        ? {
                            ...weddingDetails,
                            ...(weddingPortrait.trim()
                              ? { weddingPortrait: weddingPortrait.trim() }
                              : {}),
                            weddingEvents: weddingEvents.filter((ev) =>
                              ev.title.trim()
                            ),
                          }
                        : {}),
                    },
                    views: 1,
                    isPremium: pricing.total > BASE_PRICE,
                    amount: pricing.total,
                    paymentId: "preview",
                    orderId: "preview",
                    paymentStatus: "paid",
                    createdAt: new Date().toISOString(),
                  } satisfies WebsiteData
                }
              />
              ))}
          </div>
        </div>
      </dialog>
    </div>
  );
}
