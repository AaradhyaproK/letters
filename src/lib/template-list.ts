import type { TemplateMeta } from "@/types/website";
import { BASE_PRICE, WEDDING_BASE_PRICE, isWeddingTemplate } from "./pricing";

export const GATEWAY_SHARE_IMAGE = "/images/gateway/gateway-peacock-arch-desktop.webp";

export function templateShareImage(template?: TemplateMeta) {
  if (template?.id === "royal-gateway") return GATEWAY_SHARE_IMAGE;
  return template?.previewImage || "/images/og-cover.webp";
}

// Each design has its own canonical product page. A collection is not one
// product with interchangeable prices for unrelated templates.
export function templateList(templates: TemplateMeta[]) {
  const origin = "https://www.lovelink.in";
  return {
    "@type": "ItemList",
    name: "LoveLink invitations and digital gifts",
    numberOfItems: templates.length,
    itemListElement: templates.map((template, index) => {
      const url = origin + "/templates/" + template.id;
      return {
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Product",
          name: template.name,
          image: origin + templateShareImage(template),
          url,
          brand: { "@type": "Brand", name: "LoveLink" },
          offers: {
            "@type": "Offer",
            priceCurrency: "INR",
            price: isWeddingTemplate(template.id) ? WEDDING_BASE_PRICE : BASE_PRICE,
            availability: "https://schema.org/InStock",
            url,
          },
        },
      };
    }),
  };
}
