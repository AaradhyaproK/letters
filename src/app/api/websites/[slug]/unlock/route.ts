import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { getWebsiteBySlug } from "@/lib/website-service";

export async function POST(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const body = await req.json();
    const attempt = String(body?.password || "").trim();

    const website = await getWebsiteBySlug(params.slug);
    if (!website) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    if (!website.password) {
      return NextResponse.json({ unlocked: true });
    }

    const expected = Buffer.from(website.password, "utf8");
    const provided = Buffer.from(attempt, "utf8");
    const matches =
      expected.length === provided.length &&
      crypto.timingSafeEqual(expected, provided);

    if (!matches) {
      return NextResponse.json({ unlocked: false }, { status: 401 });
    }

    return NextResponse.json({ unlocked: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to verify password" },
      { status: 500 }
    );
  }
}
