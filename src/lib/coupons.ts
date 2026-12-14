import { FieldValue } from "firebase-admin/firestore";
import { getAdminFirestore } from "@/lib/firebase-admin";

export interface CouponRecord {
  code: string;
  discountType: "percent" | "flat";
  discountValue: number;
  minOrder?: number;
  maxUses?: number | null;
  redeemedCount: number;
  active: boolean;
  isDeveloper?: boolean;
  description?: string;
  createdAt?: string;
}

export function normalizeCouponCode(raw: string): string {
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, "")
    .slice(0, 24);
}

export function getDefaultCoupons(): Record<string, CouponRecord> {
  const devCode = normalizeCouponCode(
    process.env.DEVELOPER_COUPON_CODE || "DEVFREE100"
  );

  return {
    [devCode]: {
      code: devCode,
      discountType: "percent",
      discountValue: 100,
      minOrder: 0,
      maxUses: null,
      redeemedCount: 0,
      active: true,
      isDeveloper: true,
      description: "Developer 100% Free Coupon (Makes order ₹0)",
    },
    LOVE10: {
      code: "LOVE10",
      discountType: "flat",
      discountValue: 10,
      minOrder: 49,
      maxUses: null,
      redeemedCount: 0,
      active: true,
      description: "₹10 OFF on any LoveLink keepsake",
    },
    WEDDING50: {
      code: "WEDDING50",
      discountType: "flat",
      discountValue: 50,
      minOrder: 199,
      maxUses: null,
      redeemedCount: 0,
      active: true,
      description: "₹50 OFF on Royal Wedding Invite",
    },
  };
}

export async function getCouponByCode(
  rawCode: string
): Promise<CouponRecord | null> {
  const code = normalizeCouponCode(rawCode);
  if (!code) return null;

  const defaults = getDefaultCoupons();
  const defaultCoupon = defaults[code] || null;

  try {
    const adminDb = getAdminFirestore();
    if (adminDb) {
      const snap = await adminDb.collection("coupons").doc(code).get();
      if (snap.exists) {
        const data = snap.data() as Partial<CouponRecord>;
        return {
          code,
          discountType: data.discountType === "percent" ? "percent" : "flat",
          discountValue: Number(data.discountValue || 0),
          minOrder: Number(data.minOrder || 0),
          maxUses:
            data.maxUses === null || data.maxUses === undefined
              ? null
              : Number(data.maxUses),
          redeemedCount: Number(data.redeemedCount || 0),
          active: data.active !== false,
          isDeveloper: Boolean(data.isDeveloper || defaultCoupon?.isDeveloper),
          description: data.description || defaultCoupon?.description || "",
          createdAt: data.createdAt,
        };
      }
    }
  } catch (err) {
    console.error("Coupon lookup error:", err);
  }

  return defaultCoupon;
}

export async function validateAndPriceCoupon(
  rawCode: string,
  subtotal: number
): Promise<
  | {
      valid: true;
      coupon: CouponRecord;
      discountAmount: number;
      finalTotal: number;
      label: string;
    }
  | {
      valid: false;
      error: string;
    }
> {
  const code = normalizeCouponCode(rawCode);
  if (!code) {
    return { valid: false, error: "Please enter a coupon code." };
  }

  const coupon = await getCouponByCode(code);
  if (!coupon || !coupon.active) {
    return { valid: false, error: "Invalid or expired coupon code." };
  }

  if (coupon.minOrder && subtotal < coupon.minOrder) {
    return {
      valid: false,
      error: `Coupon ${coupon.code} requires a minimum order of ₹${coupon.minOrder}.`,
    };
  }

  if (
    typeof coupon.maxUses === "number" &&
    coupon.maxUses > 0 &&
    coupon.redeemedCount >= coupon.maxUses
  ) {
    return {
      valid: false,
      error: `Coupon ${coupon.code} has reached its maximum redemption limit.`,
    };
  }

  const rawDiscount =
    coupon.discountType === "percent"
      ? Math.round((subtotal * Math.min(100, Math.max(0, coupon.discountValue))) / 100)
      : Math.max(0, coupon.discountValue);

  const discountAmount = Math.min(subtotal, rawDiscount);
  const finalTotal = Math.max(0, subtotal - discountAmount);
  const label =
    coupon.discountType === "percent"
      ? `${coupon.discountValue}% OFF`
      : `₹${coupon.discountValue} OFF`;

  return {
    valid: true,
    coupon,
    discountAmount,
    finalTotal,
    label,
  };
}

export async function incrementCouponRedemption(rawCode: string): Promise<void> {
  const code = normalizeCouponCode(rawCode);
  if (!code) return;

  try {
    const adminDb = getAdminFirestore();
    if (!adminDb) return;

    const defaults = getDefaultCoupons();
    const fallback = defaults[code];
    const ref = adminDb.collection("coupons").doc(code);
    const snap = await ref.get();

    if (snap.exists) {
      await ref.update({
        redeemedCount: FieldValue.increment(1),
        lastRedeemedAt: new Date().toISOString(),
      });
    } else if (fallback) {
      await ref.set({
        ...fallback,
        redeemedCount: 1,
        createdAt: new Date().toISOString(),
        lastRedeemedAt: new Date().toISOString(),
      });
    }
  } catch (err) {
    console.error("Failed to increment coupon redemption:", err);
  }
}

export async function listAllCoupons(): Promise<CouponRecord[]> {
  const merged = new Map<string, CouponRecord>();
  const defaults = getDefaultCoupons();
  for (const [k, v] of Object.entries(defaults)) {
    merged.set(k, v);
  }

  try {
    const adminDb = getAdminFirestore();
    if (adminDb) {
      const snap = await adminDb.collection("coupons").get();
      snap.forEach((doc) => {
        const data = doc.data() as Partial<CouponRecord>;
        const code = normalizeCouponCode(doc.id);
        const existing = merged.get(code);
        merged.set(code, {
          code,
          discountType: data.discountType === "percent" ? "percent" : "flat",
          discountValue: Number(data.discountValue ?? existing?.discountValue ?? 0),
          minOrder: Number(data.minOrder ?? existing?.minOrder ?? 0),
          maxUses:
            data.maxUses === undefined
              ? (existing?.maxUses ?? null)
              : data.maxUses,
          redeemedCount: Number(data.redeemedCount || 0),
          active: data.active !== false,
          isDeveloper: Boolean(data.isDeveloper || existing?.isDeveloper),
          description: data.description || existing?.description || "",
          createdAt: data.createdAt,
        });
      });
    }
  } catch (err) {
    console.error("List coupons error:", err);
  }

  return Array.from(merged.values());
}
