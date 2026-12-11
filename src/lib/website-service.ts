import { doc, getDoc } from "firebase/firestore";
import { DEMO_WEBSITES } from "@/lib/constants";
import { getAdminFirestore } from "@/lib/firebase-admin";
import { getFirebaseClientDb } from "@/lib/firebase";
import { WebsiteData } from "@/types/website";

function serializeWebsiteDoc(
  slug: string,
  data: Record<string, unknown>
): WebsiteData {
  const rawCreatedAt = data.createdAt as
    | string
    | { toDate?: () => Date }
    | undefined;

  const createdAt =
    typeof rawCreatedAt === "string"
      ? rawCreatedAt
      : rawCreatedAt && typeof rawCreatedAt.toDate === "function"
      ? rawCreatedAt.toDate().toISOString()
      : new Date().toISOString();

  return {
    slug,
    template: (data.template as WebsiteData["template"]) || "proposal",
    names: (data.names as WebsiteData["names"]) || {
      sender: "Someone Special",
      partner: "You",
    },
    message: String(data.message || ""),
    specialDate: String(data.specialDate || ""),
    photos: Array.isArray(data.photos) ? (data.photos as string[]) : [],
    music: String(data.music || "moonlight-serenade"),
    password: data.password ? String(data.password) : null,
    createdAt,
    views: typeof data.views === "number" ? data.views : 0,
    isPremium: Boolean(data.isPremium),
    plan: (data.plan as WebsiteData["plan"]) || "basic",
    amount: typeof data.amount === "number" ? data.amount : 99,
    paymentId: String(data.paymentId || ""),
    orderId: String(data.orderId || ""),
    paymentStatus: (data.paymentStatus as WebsiteData["paymentStatus"]) || "paid",
    ownerEmail: data.ownerEmail ? String(data.ownerEmail) : undefined,
    extraData:
      data.extraData && typeof data.extraData === "object"
        ? (data.extraData as WebsiteData["extraData"])
        : undefined,
  };
}

export async function getWebsiteBySlug(
  slug: string
): Promise<WebsiteData | null> {
  if (!slug) return null;

  if (DEMO_WEBSITES[slug]) {
    return DEMO_WEBSITES[slug];
  }

  try {
    const adminDb = getAdminFirestore();
    if (adminDb) {
      const snap = await adminDb.collection("websites").doc(slug).get();
      if (!snap.exists) return null;
      return serializeWebsiteDoc(slug, snap.data() as Record<string, unknown>);
    }

    const clientDb = getFirebaseClientDb();
    if (clientDb) {
      const snap = await getDoc(doc(clientDb, "websites", slug));
      if (!snap.exists()) return null;
      return serializeWebsiteDoc(slug, snap.data() as Record<string, unknown>);
    }
  } catch (err) {
    console.error("Failed to fetch website:", err);
  }

  return null;
}
