import { NextRequest, NextResponse } from "next/server";
import Razorpay from "razorpay";
import { DEMO_WEBSITES } from "@/lib/constants";
import { validateAndPriceCoupon } from "@/lib/coupons";
import { getAdminFirestore } from "@/lib/firebase-admin";
import { calculateOrderPricing } from "@/lib/pricing";
import { sanitizeCustomSlug } from "@/lib/slug";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const customSlug = sanitizeCustomSlug(String(body?.customSlug || ""));
    const hasCustomSlug = customSlug.length >= 3;
    const hasPassword = Boolean(body?.hasPassword);
    const photoCount = Math.max(0, Math.min(20, Number(body?.photoCount || 0)));
    const template = String(body?.template || "proposal");
    const couponCode = String(body?.couponCode || "").trim();

    if (hasCustomSlug) {
      if (DEMO_WEBSITES[customSlug] || customSlug.startsWith("demo-")) {
        return NextResponse.json(
          { error: `The custom link "/s/${customSlug}" is reserved.` },
          { status: 409 }
        );
      }
      try {
        const adminDb = getAdminFirestore();
        if (adminDb) {
          const existing = await adminDb
            .collection("websites")
            .doc(customSlug)
            .get();
          if (existing.exists) {
            return NextResponse.json(
              {
                error: `The custom link "/s/${customSlug}" is already taken. Please choose another one.`,
              },
              { status: 409 }
            );
          }
        }
      } catch (dbErr) {
        console.error("Slug check skipped due to Firestore error:", dbErr);
      }
    }

    const pricing = calculateOrderPricing({
      template,
      hasCustomSlug,
      hasPassword,
      photoCount,
    });

    let finalTotal = pricing.total;
    let discountAmount = 0;
    let appliedCode = "";

    if (couponCode) {
      const couponRes = await validateAndPriceCoupon(couponCode, pricing.total);
      if (!couponRes.valid) {
        return NextResponse.json({ error: couponRes.error }, { status: 400 });
      }
      finalTotal = couponRes.finalTotal;
      discountAmount = couponRes.discountAmount;
      appliedCode = couponRes.coupon.code;
    }

    if (finalTotal === 0) {
      return NextResponse.json({
        freeOrder: true,
        mockMode: false,
        orderId: `free_${Date.now()}`,
        amount: 0,
        currency: "INR",
        appliedCode,
        discountAmount,
      });
    }

    const keyId = (
      process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
    )?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
    const isConfigured =
      keyId &&
      keySecret &&
      !keyId.includes("xxxxxxxx") &&
      !keySecret.startsWith("your_");

    const amountPaise = finalTotal * 100;
    if (amountPaise < 100) {
      return NextResponse.json(
        { error: "Minimum order amount is 100 paise (₹1)." },
        { status: 400 }
      );
    }

    if (!isConfigured) {
      return NextResponse.json({
        mockMode: true,
        orderId: `order_test_${Date.now()}`,
        amount: amountPaise,
        currency: "INR",
        keyId: "rzp_test_placeholder",
      });
    }

    const razorpay = new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    });

    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `lovelink_${Date.now()}`,
      notes: {
        customSlug: hasCustomSlug ? customSlug : "auto",
        passwordLock: hasPassword ? "yes" : "no",
        photoCount: String(photoCount),
        platform: "LoveLink",
      },
    });

    return NextResponse.json({
      mockMode: false,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
    });
  } catch (error: unknown) {
    console.error("Razorpay order creation failed:", error);
    const statusCode =
      typeof error === "object" &&
      error !== null &&
      "statusCode" in error &&
      Number((error as { statusCode?: number }).statusCode) === 401
        ? 401
        : 500;
    return NextResponse.json(
      {
        error:
          statusCode === 401
            ? "Razorpay authentication failed. Check API keys."
            : "Failed to initiate payment order.",
      },
      { status: statusCode }
    );
  }
}
