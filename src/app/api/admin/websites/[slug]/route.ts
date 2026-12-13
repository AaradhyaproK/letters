import { NextRequest, NextResponse } from "next/server";
import { deleteCloudinaryImages } from "@/lib/cloudinary-server";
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

    return { ok: true as const, adminDb };
  } catch {
    return { ok: false as const, status: 401, error: "Invalid auth token" };
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const authResult = await verifyAdminRequest(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    const body = await req.json();
    const updates: Record<string, unknown> = {};

    if (body.names && typeof body.names === "object") {
      updates.names = {
        sender: String(body.names.sender || "").slice(0, 60),
        partner: String(body.names.partner || "").slice(0, 60),
      };
    }
    if (typeof body.message === "string") {
      updates.message = body.message.slice(0, 4000);
    }
    if (typeof body.template === "string") {
      updates.template = body.template;
    }
    if (body.password === null || typeof body.password === "string") {
      updates.password = body.password ? body.password.slice(0, 50) : null;
    }
    if (typeof body.isPremium === "boolean") {
      updates.isPremium = body.isPremium;
    }

    await authResult.adminDb
      .collection("websites")
      .doc(params.slug)
      .update(updates);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin update error:", error);
    return NextResponse.json(
      { error: "Failed to update website." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const authResult = await verifyAdminRequest(req);
  if (!authResult.ok) {
    return NextResponse.json(
      { error: authResult.error },
      { status: authResult.status }
    );
  }

  try {
    const docRef = authResult.adminDb.collection("websites").doc(params.slug);
    const snap = await docRef.get();
    if (snap.exists) {
      const data = snap.data() as {
        photos?: string[];
        extraData?: { voiceNoteUrl?: string };
      };
      const assetsToDelete = [
        ...(Array.isArray(data.photos) ? data.photos : []),
        ...(data.extraData?.voiceNoteUrl ? [data.extraData.voiceNoteUrl] : []),
      ];
      if (assetsToDelete.length > 0) {
        await deleteCloudinaryImages(assetsToDelete);
      }
      await docRef.delete();
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Admin delete error:", error);
    return NextResponse.json(
      { error: "Failed to delete website." },
      { status: 500 }
    );
  }
}
