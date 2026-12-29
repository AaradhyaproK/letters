import type { MetadataRoute } from "next";
import { TEMPLATES } from "@/lib/constants";
import { SEO_LANDING_PAGES } from "@/lib/seo-pages";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://www.lovelink.in";
  // Omit lastModified until a real per-page edit timestamp is available.

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/templates`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/games`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/quiz`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/games/scratch-coupons`,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/games/spin-wheel`,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/games/whos-more-likely`,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/games/couple-wrapped`,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/s/demo-quiz`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/s/demo-scratch`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/s/demo-wheel`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/s/demo-likely`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/s/demo-wrapped`,
      changeFrequency: "monthly",
      priority: 0.8,
    },
  ];

  const landingRoutes: MetadataRoute.Sitemap = Object.keys(
    SEO_LANDING_PAGES
  ).map((slug) => ({
    url: `${baseUrl}/${slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  const templateAndDemoRoutes: MetadataRoute.Sitemap = TEMPLATES.flatMap((t) => [
    {
      url: `${baseUrl}/templates/${t.id}`,
      changeFrequency: "weekly" as const,
      priority: 0.85,
    },
    {
      url: `${baseUrl}/s/${t.demoSlug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    },
  ]);

  const legalAndTrustRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/about`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/contact`,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/terms`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
    {
      url: `${baseUrl}/refund-policy`,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  return [
    ...coreRoutes,
    ...landingRoutes,
    ...templateAndDemoRoutes,
    ...legalAndTrustRoutes,
  ];
}
