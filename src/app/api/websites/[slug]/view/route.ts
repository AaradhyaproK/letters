import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { DEMO_WEBSITES } from "@/lib/constants";
import { getAdminFirestore } from "@/lib/firebase-admin";

export async function POST(
  _req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;

  if (!slug || DEMO_WEBSITES[slug]) {
    return NextResponse.json({ ok: true, demo: true });
  }

  try {
    const adminDb = getAdminFirestore();
    if (!adminDb) {
      return NextResponse.json({ ok: false, reason: "admin_not_configured" });
    }

    const docRef = adminDb.collection("websites").doc(slug);
    await docRef.update({
      views: FieldValue.increment(1),
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to increment view:", error);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
