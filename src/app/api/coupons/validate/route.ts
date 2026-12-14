import { NextRequest, NextResponse } from "next/server";
import { validateAndPriceCoupon } from "@/lib/coupons";
import { calculateOrderPricing } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const code = String(body?.code || "");
    const template = String(body?.template || "proposal");
    const hasCustomSlug = Boolean(body?.hasCustomSlug);
    const hasPassword = Boolean(body?.hasPassword);
    const photoCount = Math.max(0, Math.min(20, Number(body?.photoCount || 0)));

    const pricing = calculateOrderPricing({
      template,
      hasCustomSlug,
      hasPassword,
      photoCount,
    });

    const result = await validateAndPriceCoupon(code, pricing.total);
    if (!result.valid) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      valid: true,
      code: result.coupon.code,
      label: result.label,
      description: result.coupon.description || "",
      isDeveloper: Boolean(result.coupon.isDeveloper),
      subtotal: pricing.total,
      discountAmount: result.discountAmount,
      finalTotal: result.finalTotal,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to validate coupon code." },
      { status: 500 }
    );
  }
}
