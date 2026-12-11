import { NextRequest, NextResponse } from "next/server";
import { createEditToken } from "@/lib/edit-token";
import { getAdminFirestore } from "@/lib/firebase-admin";
import { WebsiteData } from "@/types/website";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body?.email || "")
      .trim()
      .toLowerCase();
    const rawSlug = String(body?.slug || "").trim();
    // Allow pasting full URL or just slug
    const slug = rawSlug.includes("/s/")
      ? rawSlug.split("/s/").pop()?.split(/[?#]/)[0] || ""
      : rawSlug;

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter the email address used when creating the link." },
        { status: 400 }
      );
    }

    const adminDb = getAdminFirestore();
    if (!adminDb) {
      return NextResponse.json(
        { error: "Database is not configured on the server." },
        { status: 500 }
      );
    }

    const results: Array<{
      slug: string;
      template: string;
      names: { sender: string; partner: string };
      photosCount: number;
      createdAt: string;
      views: number;
      editToken: string;
    }> = [];

    if (slug) {
      const snap = await adminDb.collection("websites").doc(slug).get();
      if (snap.exists) {
        const data = snap.data() as WebsiteData;
        if (data.ownerEmail?.toLowerCase() === email) {
          results.push({
            slug: snap.id,
            template: data.template,
            names: data.names,
            photosCount: Array.isArray(data.photos) ? data.photos.length : 0,
            createdAt: data.createdAt,
            views: data.views || 0,
            editToken: createEditToken(snap.id),
          });
        }
      }
    } else {
      const snap = await adminDb
        .collection("websites")
        .where("ownerEmail", "==", email)
        .limit(20)
        .get();

      snap.docs.forEach((doc) => {
        const data = doc.data() as WebsiteData;
        results.push({
          slug: doc.id,
          template: data.template,
          names: data.names,
          photosCount: Array.isArray(data.photos) ? data.photos.length : 0,
          createdAt: data.createdAt,
          views: data.views || 0,
          editToken: createEditToken(doc.id),
        });
      });
    }

    if (results.length === 0) {
      return NextResponse.json(
        {
          error:
            "No LoveLink websites found for that email address. Double-check the email you used during creation.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({ websites: results });
  } catch (error) {
    console.error("Manage lookup error:", error);
    return NextResponse.json(
      { error: "Failed to look up your LoveLink websites." },
      { status: 500 }
    );
  }
}
