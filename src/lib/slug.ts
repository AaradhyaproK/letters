const SLUG_CHARS = "abcdefghjkmnpqrstuvwxyz23456789";

export function sanitizePartnerName(partnerName: string): string {
  const cleaned = partnerName
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 24);

  return cleaned || "love";
}

export function sanitizeCustomSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
}

export function generateRandomCode(length = 4): string {
  let result = "";
  for (let i = 0; i < length; i++) {
    const idx = Math.floor(Math.random() * SLUG_CHARS.length);
    result += SLUG_CHARS[idx];
  }
  return result;
}

export function generateWebsiteSlug(partnerName: string): string {
  return `${sanitizePartnerName(partnerName)}-${generateRandomCode(4)}`;
}
