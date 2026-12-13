import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://lovelink.in";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/templates", "/create", "/s/demo-"],
        disallow: ["/admin", "/api/", "/manage", "/delete"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
