import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = "https://www.lovelink.in";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/templates", "/s/demo-"],
        // Note: Do NOT disallow /s/ so crawlers can read the noindex tag on user /s/* pages
        disallow: ["/manage", "/create", "/api/", "/admin", "/delete"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
