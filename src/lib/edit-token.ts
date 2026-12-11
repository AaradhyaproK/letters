import crypto from "crypto";

function getEditSecret(): string {
  return (
    process.env.RAZORPAY_KEY_SECRET ||
    process.env.FIREBASE_PRIVATE_KEY ||
    "lovelink_local_edit_secret"
  );
}

export function createEditToken(slug: string): string {
  return crypto
    .createHmac("sha256", getEditSecret())
    .update(`edit:${slug}`)
    .digest("hex");
}

export function verifyEditToken(slug: string, token: string): boolean {
  if (!token || typeof token !== "string") return false;
  const expected = createEditToken(slug);
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(token, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
