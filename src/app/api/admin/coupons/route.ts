import { NextRequest, NextResponse } from "next/server";
import {
  listAllCoupons,
  normalizeCouponCode,
} from "@/lib/coupons";
import { getAdminAuth, getAdminFirestore } from "@/lib/firebase-admin";

export const dynamic = "force-dynamic";

async function verifyAdminRequest(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { ok: false as const, status: 401, error: "Missing auth token" };
  }

  const token = authHeader.slice(7);
  const adminAuth = getAdminAuth();
  const adminDb = getAdminFirestore();

  if (!adminAuth || !adminDb) {
    return {
      ok: false as const,
      status: 500,
      error: "Firebase Admin SDK is not configured on the server.",
    };
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    const adminEmail = process.env.ADMIN_EMAIL;
    const isEmailAdmin =
      Boolean(adminEmail) &&
      decoded.email?.toLowerCase() === adminEmail?.toLowerCase();
    const isClaimAdmin = decoded.admin === true;

    let isCollectionAdmin = false;
    if (!isEmailAdmin && !isClaimAdmin) {
      const adminDoc = await adminDb.collection("admins").doc(decoded.uid).get();
      isCollectionAdmin = adminDoc.exists;
    }

    if (!isEmailAdmin && !isClaimAdmin && !isCollectionAdmin) {
      return { ok: false as const, status: 403, error: "Forbidden: Admin only" };
    }

    return { ok: true as const, adminDb };
  } catch {
    return { ok: false as const, status: 401, error: "Invalid auth token" };
  }
}

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const coupons = await listAllCoupons();
  return NextResponse.json({ coupons });
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  try {
    const body = await req.json();
    const code = normalizeCouponCode(String(body?.code || ""));
    if (code.length < 3) {
      return NextResponse.json(
        { error: "Coupon code must be at least 3 characters (A-Z, 0-9)." },
        { status: 400 }
      );
    }

    const discountType =
      body?.discountType === "percent" ? "percent" : "flat";
    const discountValue = Math.max(1, Number(body?.discountValue || 0));
    if (discountType === "percent" && discountValue > 100) {
      return NextResponse.json(
        { error: "Percentage discount cannot exceed 100%." },
        { status: 400 }
      );
    }

    const minOrder = Math.max(0, Number(body?.minOrder || 0));
    const maxUses =
      body?.maxUses && Number(body.maxUses) > 0 ? Number(body.maxUses) : null;
    const description = String(body?.description || "").trim().slice(0, 120);

    const ref = auth.adminDb.collection("coupons").doc(code);
    const existing = await ref.get();
    const prevRedeemed = existing.exists
      ? Number(existing.data()?.redeemedCount || 0)
      : 0;

    const record = {
      code,
      discountType,
      discountValue,
      minOrder,
      maxUses,
      redeemedCount: prevRedeemed,
      active: body?.active !== false,
      isDeveloper: Boolean(body?.isDeveloper),
      description:
        description ||
        (discountType === "percent"
          ? `${discountValue}% OFF`
          : `₹${discountValue} OFF`),
      createdAt: existing.exists
        ? existing.data()?.createdAt || new Date().toISOString()
        : new Date().toISOString(),
    };

    await ref.set(record, { merge: true });
    return NextResponse.json({ coupon: record });
  } catch {
    return NextResponse.json(
      { error: "Failed to save coupon." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth.ok) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const code = normalizeCouponCode(
    req.nextUrl.searchParams.get("code") || ""
  );
  if (!code) {
    return NextResponse.json({ error: "Coupon code required." }, { status: 400 });
  }

  await auth.adminDb.collection("coupons").doc(code).delete();
  return NextResponse.json({ deleted: code });
}
