import { NextRequest, NextResponse } from "next/server";
import { DEMO_WEBSITES } from "@/lib/constants";
import { getAdminFirestore } from "@/lib/firebase-admin";
import { generateRandomCode, sanitizeCustomSlug } from "@/lib/slug";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get("slug") || "";
  const slug = sanitizeCustomSlug(raw);

  if (slug.length < 3) {
    return NextResponse.json({
      available: false,
      slug,
      reason: "Must be at least 3 characters.",
    });
  }

  if (DEMO_WEBSITES[slug] || slug.startsWith("demo-")) {
    return NextResponse.json({
      available: false,
      slug,
      reason: "This link is reserved.",
      suggestions: [
        `${slug}-${generateRandomCode(2)}`,
        `${slug}-${generateRandomCode(3)}`,
      ],
    });
  }

  try {
    const adminDb = getAdminFirestore();
    if (adminDb) {
      const snap = await adminDb.collection("websites").doc(slug).get();
      if (snap.exists) {
        return NextResponse.json({
          available: false,
          slug,
          reason: "This custom link is already taken.",
          suggestions: [
            `${slug}-${generateRandomCode(2)}`,
            `${slug}-${generateRandomCode(3)}`,
          ],
        });
      }
    }

    return NextResponse.json({ available: true, slug });
  } catch (err) {
    console.error("Slug availability check failed:", err);
    return NextResponse.json({ available: true, slug });
  }
}
