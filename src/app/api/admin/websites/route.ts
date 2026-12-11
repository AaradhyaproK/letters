import { NextRequest, NextResponse } from "next/server";
import { getAdminAuth, getAdminFirestore } from "@/lib/firebase-admin";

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

    return { ok: true as const, adminDb, uid: decoded.uid };
  } catch {
    return { ok: false as const, status: 401, error: "Invalid auth token" };
  }
}

export async function GET(req: NextRequest) {
  const authResult = await verifyAdminRequest(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    const snapshot = await authResult.adminDb
      .collection("websites")
      .orderBy("createdAt", "desc")
      .limit(200)
      .get();

    const websites = snapshot.docs.map((doc) => ({
      slug: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ websites });
  } catch (error) {
    console.error("Admin fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch websites." },
      { status: 500 }
    );
  }
}
