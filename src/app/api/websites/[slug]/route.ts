import { NextRequest, NextResponse } from "next/server";
import { deleteCloudinaryImages } from "@/lib/cloudinary-server";
import { PRICING_PLANS, TEMPLATES } from "@/lib/constants";
import { verifyEditToken } from "@/lib/edit-token";
import { getAdminFirestore } from "@/lib/firebase-admin";
import { getWebsiteBySlug } from "@/lib/website-service";
import { PlanId, TemplateId } from "@/types/website";

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const token = req.nextUrl.searchParams.get("editToken") || "";
  if (!verifyEditToken(params.slug, token)) {
    return NextResponse.json(
      { error: "Invalid or missing edit token." },
      { status: 403 }
    );
  }

  const website = await getWebsiteBySlug(params.slug);
  if (!website) {
    return NextResponse.json({ error: "Website not found." }, { status: 404 });
  }

  return NextResponse.json({ website });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;

  try {
    const body = await req.json();
    const { editToken, websiteInput } = body;

    if (!verifyEditToken(slug, String(editToken || ""))) {
      return NextResponse.json(
        { error: "Unauthorized to edit this LoveLink." },
        { status: 403 }
      );
    }

    const templateId = websiteInput?.template as TemplateId;
    if (!TEMPLATES.some((t) => t.id === templateId)) {
      return NextResponse.json({ error: "Invalid template." }, { status: 400 });
    }

    const sender = String(websiteInput?.names?.sender || "").trim();
    const partner = String(websiteInput?.names?.partner || "").trim();
    const message = String(websiteInput?.message || "").trim();
    const specialDate = String(websiteInput?.specialDate || "").trim();

    if (!sender || !partner || !message) {
      return NextResponse.json(
        { error: "Sender name, partner name, and message are required." },
        { status: 400 }
      );
    }

    const planId = (websiteInput?.plan as PlanId) || "premium";
    const plan = PRICING_PLANS.find((p) => p.id === planId) || PRICING_PLANS[1];

    const rawPhotos = Array.isArray(websiteInput?.photos)
      ? websiteInput.photos
      : [];
    const photos = rawPhotos
      .filter((u: unknown): u is string => typeof u === "string" && u.startsWith("http"))
      .slice(0, plan.maxPhotos);

    const musicId = "none";
    const password = websiteInput?.password
      ? String(websiteInput.password).trim().slice(0, 50)
      : null;

    const updates: Record<string, unknown> = {
      template: templateId,
      names: {
        sender: sender.slice(0, 60),
        partner: partner.slice(0, 60),
      },
      message: message.slice(0, 4000),
      specialDate: specialDate.slice(0, 80),
      photos,
      music: musicId,
      password,
    };

    if (websiteInput?.extraData && typeof websiteInput.extraData === "object") {
      updates.extraData = websiteInput.extraData;
    }

    const adminDb = getAdminFirestore();
    if (adminDb) {
      await adminDb.collection("websites").doc(slug).update(updates);
    }

    return NextResponse.json({
      success: true,
      slug,
      persistedToFirestore: Boolean(adminDb),
      updates,
    });
  } catch (error) {
    console.error("Failed to update website:", error);
    return NextResponse.json(
      { error: "Failed to save changes." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  const { slug } = params;

  try {
    const body = await req.json().catch(() => ({}));
    const editToken = String(
      body?.editToken || req.nextUrl.searchParams.get("editToken") || ""
    );

    if (!verifyEditToken(slug, editToken)) {
      return NextResponse.json(
        { error: "Unauthorized to delete this LoveLink." },
        { status: 403 }
      );
    }

    const adminDb = getAdminFirestore();
    let deletedImages = 0;

    if (adminDb) {
      const docRef = adminDb.collection("websites").doc(slug);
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
          deletedImages = await deleteCloudinaryImages(assetsToDelete);
        }
        await docRef.delete();
      }
    }

    return NextResponse.json({
      success: true,
      slug,
      deletedImages,
    });
  } catch (error) {
    console.error("Failed to delete website:", error);
    return NextResponse.json(
      { error: "Failed to delete website." },
      { status: 500 }
    );
  }
}
