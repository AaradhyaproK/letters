import crypto from "crypto";

export function extractCloudinaryPublicId(url: string): string | null {
  if (!url.includes("res.cloudinary.com")) return null;
  // Example: https://res.cloudinary.com/<cloud>/image/upload/v123456/lovelink/abc.jpg
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[a-zA-Z0-9]+$/);
  return match ? match[1] : null;
}

export async function deleteCloudinaryImages(urls: string[]): Promise<number> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (
    !cloudName ||
    !apiKey ||
    !apiSecret ||
    apiKey.startsWith("your_") ||
    apiSecret.startsWith("your_")
  ) {
    return 0;
  }

  let deletedCount = 0;

  for (const url of urls) {
    const publicId = extractCloudinaryPublicId(url);
    if (!publicId) continue;

    const timestamp = Math.floor(Date.now() / 1000);
    const signatureBase = `public_id=${publicId}&timestamp=${timestamp}${apiSecret}`;
    const signature = crypto
      .createHash("sha1")
      .update(signatureBase)
      .digest("hex");

    const form = new URLSearchParams();
    form.append("public_id", publicId);
    form.append("timestamp", String(timestamp));
    form.append("api_key", apiKey);
    form.append("signature", signature);

    const resourceType = url.includes("/video/upload/") ? "video" : "image";
    try {
      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/destroy`,
        {
          method: "POST",
          body: form,
        }
      );
      if (res.ok) deletedCount++;
    } catch (err) {
      console.error("Failed to delete Cloudinary image:", publicId, err);
    }
  }

  return deletedCount;
}
