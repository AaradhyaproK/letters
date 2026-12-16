import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { PRICING_PLANS, TEMPLATES } from "@/lib/constants";
import {
  incrementCouponRedemption,
  validateAndPriceCoupon,
} from "@/lib/coupons";
import { createEditToken } from "@/lib/edit-token";
import { sendOrderLinksEmail } from "@/lib/email";
import { getAdminFirestore } from "@/lib/firebase-admin";
import { calculateOrderPricing } from "@/lib/pricing";
import { generateWebsiteSlug, sanitizeCustomSlug } from "@/lib/slug";
import { PlanId, TemplateId, WebsiteData } from "@/types/website";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      mockMode,
      freeOrder,
      couponCode,
      websiteInput,
    } = body;

    const planId = (websiteInput?.plan as PlanId) || "premium";
    const plan = PRICING_PLANS.find((p) => p.id === planId);
    if (!plan) {
      return NextResponse.json({ error: "Invalid plan." }, { status: 400 });
    }

    const templateId = websiteInput?.template as TemplateId;
    const isGameTemplate =
      templateId === "quiz" ||
      templateId === "scratch" ||
      templateId === "wheel" ||
      templateId === "likely" ||
      templateId === "wrapped";
    if (!isGameTemplate && !TEMPLATES.some((t) => t.id === templateId)) {
      return NextResponse.json({ error: "Invalid template." }, { status: 400 });
    }

    const sender = String(websiteInput?.names?.sender || "").trim();
    const partner = String(websiteInput?.names?.partner || "").trim();
    const message =
      String(websiteInput?.message || "").trim() ||
      (isGameTemplate ? "A special LoveLink couple game made for you!" : "");
    const specialDate = String(websiteInput?.specialDate || "").trim();

    if (!sender || !partner || !message) {
      return NextResponse.json(
        { error: "Sender name, partner name, and message are required." },
        { status: 400 }
      );
    }

    const rawPhotos = Array.isArray(websiteInput?.photos)
      ? websiteInput.photos
      : [];
    const photos = rawPhotos
      .filter(
        (u: unknown): u is string =>
          typeof u === "string" &&
          (u.startsWith("http") || u.startsWith("/images/"))
      )
      .slice(0, plan.maxPhotos);

    const musicId = "none";
    const password = websiteInput?.password
      ? String(websiteInput.password).trim().slice(0, 50)
      : null;

    const customSlugInput = sanitizeCustomSlug(
      String(websiteInput?.customSlug || "")
    );
    const hasCustomSlug = customSlugInput.length >= 3;
    const hasPassword = Boolean(password);

    const pricing = calculateOrderPricing({
      template: String(websiteInput?.template || "proposal"),
      hasCustomSlug,
      hasPassword,
      photoCount: photos.length,
    });

    let finalTotal = pricing.total;
    let discountAmount = 0;
    let appliedCode = "";

    if (couponCode && String(couponCode).trim()) {
      const couponRes = await validateAndPriceCoupon(
        String(couponCode),
        pricing.total
      );
      if (!couponRes.valid) {
        return NextResponse.json({ error: couponRes.error }, { status: 400 });
      }
      finalTotal = couponRes.finalTotal;
      discountAmount = couponRes.discountAmount;
      appliedCode = couponRes.coupon.code;
    }

    const isFreeOrder = Boolean(freeOrder) && finalTotal === 0;

    // Verify Razorpay signature when not in local mock mode or verified ₹0 coupon order
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    if (!mockMode && !isFreeOrder) {
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return NextResponse.json(
          { error: "Missing required Razorpay verification fields." },
          { status: 400 }
        );
      }

      if (!keySecret || keySecret.startsWith("your_")) {
        return NextResponse.json(
          { error: "Razorpay secret key is not configured on the server." },
          { status: 500 }
        );
      }

      const expectedSignature = crypto
        .createHmac("sha256", keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");

      const a = Buffer.from(expectedSignature, "utf8");
      const b = Buffer.from(String(razorpay_signature), "utf8");
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return NextResponse.json(
          { error: "Payment signature verification failed." },
          { status: 400 }
        );
      }
    }

    const adminDb = getAdminFirestore();
    let slug = hasCustomSlug
      ? customSlugInput
      : generateWebsiteSlug(partner);

    if (adminDb) {
      if (hasCustomSlug) {
        const existing = await adminDb.collection("websites").doc(slug).get();
        if (existing.exists) {
          return NextResponse.json(
            {
              error: `The custom link "/s/${slug}" is already taken. Please choose another one.`,
            },
            { status: 409 }
          );
        }
      } else {
        // Ensure auto-generated slug uniqueness
        for (let attempt = 0; attempt < 5; attempt++) {
          const existing = await adminDb.collection("websites").doc(slug).get();
          if (!existing.exists) break;
          slug = generateWebsiteSlug(partner);
        }
      }
    }

    const customerEmail = String(
      websiteInput?.email || websiteInput?.ownerEmail || ""
    )
      .trim()
      .toLowerCase()
      .slice(0, 150);

    const websiteData: WebsiteData = {
      slug,
      template: templateId,
      names: {
        sender: sender.slice(0, 60),
        partner: partner.slice(0, 60),
      },
      message: message.slice(0, 4000),
      specialDate: specialDate.slice(0, 80),
      photos,
      music: musicId.slice(0, 200),
      password: password || null,
      createdAt: new Date().toISOString(),
      views: 0,
      isPremium: hasCustomSlug || hasPassword,
      plan: hasCustomSlug && hasPassword ? "royal" : hasCustomSlug || hasPassword ? "premium" : "basic",
      amount: finalTotal,
      paymentId: String(
        razorpay_payment_id ||
          (isFreeOrder ? `free_coupon_${Date.now()}` : `pay_test_${Date.now()}`)
      ),
      orderId: String(
        razorpay_order_id ||
          (isFreeOrder ? `free_order_${Date.now()}` : `order_test_${Date.now()}`)
      ),
      paymentStatus: "paid",
      ...(appliedCode ? { couponCode: appliedCode, discountAmount } : {}),
      ...(customerEmail ? { ownerEmail: customerEmail } : {}),
      ...(websiteInput?.extraData && typeof websiteInput.extraData === "object"
        ? { extraData: websiteInput.extraData }
        : {}),
    };

    if (adminDb) {
      await adminDb.collection("websites").doc(slug).set(websiteData);
    }

    if (appliedCode) {
      await incrementCouponRedemption(appliedCode);
    }

    const editToken = createEditToken(slug);
    const appUrl = (
      process.env.NEXT_PUBLIC_APP_URL ||
      req.nextUrl.origin ||
      "http://localhost:3000"
    ).replace(/\/+$/, "");
    const liveUrl = `${appUrl}/s/${slug}`;
    const editUrl = `${appUrl}/create?edit=${encodeURIComponent(
      slug
    )}&token=${encodeURIComponent(editToken)}`;

    // Attach live & edit links to Razorpay payment notes when live/test keys are active
    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    if (
      !mockMode &&
      !isFreeOrder &&
      keyId &&
      keySecret &&
      !keyId.includes("xxxxxxxx") &&
      !keySecret.startsWith("your_") &&
      razorpay_payment_id
    ) {
      try {
        const rzp = new Razorpay({ key_id: keyId, key_secret: keySecret });
        await rzp.payments.edit(String(razorpay_payment_id), {
          notes: {
            live_link: liveUrl,
            edit_link: editUrl,
            partner: websiteData.names.partner,
          },
        });
      } catch {
        // Non-blocking if Razorpay notes update fails
      }
    }

    const emailSent = customerEmail
      ? await sendOrderLinksEmail({
          to: customerEmail,
          senderName: websiteData.names.sender,
          partnerName: websiteData.names.partner,
          liveUrl,
          editUrl,
          password: websiteData.password,
          amount: websiteData.amount,
          paymentId: websiteData.paymentId,
          orderId: websiteData.orderId,
        })
      : false;

    return NextResponse.json({
      success: true,
      slug,
      url: `/s/${slug}`,
      editToken,
      emailSent,
      persistedToFirestore: Boolean(adminDb),
      website: websiteData,
    });
  } catch (error) {
    console.error("Payment verification error:", error);
    return NextResponse.json(
      { error: "Failed to verify payment and create website." },
      { status: 500 }
    );
  }
}
