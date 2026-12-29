import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import nextConfig from "../next.config.mjs";

const source = (name) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");

test("wedding landing share image exists and both social cards use it", () => {
  const page = source("src/app/digital-wedding-invitation-india/page.tsx");
  const image = page.match(/const SHARE_IMAGE = "([^"]+)";/)?.[1];
  assert.ok(image);
  assert.ok(existsSync(new URL(`../public${image}`, import.meta.url)));
  assert.match(page, /url: SHARE_IMAGE,/);
  assert.match(page, /images: \[SHARE_IMAGE\]/);
  assert.doesNotMatch(page, /royal-wedding-hero\.webp/);
});

test("wedding landing price and affordable keepsake FAQ match checkout pricing", () => {
  const pricing = source("src/lib/pricing.ts");
  assert.match(pricing, /WEDDING_BASE_PRICE = 199;/);
  assert.match(pricing, /BASE_PRICE = 49;/);
  const pages = source("src/lib/seo-pages.ts");
  const wedding = pages.split('"digital-wedding-invitation-india": {')[1].split('"unique-gift-under-100": {')[0];
  assert.match(wedding, /QR card from ₹199\./);
  assert.doesNotMatch(wedding, /₹49/);
  assert.match(pages, /Wedding invitation templates start at ₹199\./);
  assert.doesNotMatch(pages, /Every one of our 6 templates starts at ₹49/);
});

test("refund links resolve to the canonical page and legacy URL redirects", async () => {
  assert.ok(existsSync(new URL("../src/app/refund-policy/page.tsx", import.meta.url)));
  const knowledge = source("src/lib/chatbot-knowledge.ts");
  assert.doesNotMatch(knowledge, /href: "\/refund"/);
  assert.match(knowledge, /href: "\/refund-policy"/);
  const redirects = await nextConfig.redirects();
  assert.deepEqual(redirects.find((r) => r.source === "/refund"), {
    source: "/refund", destination: "/refund-policy", permanent: true,
  });
});

test("the homepage prioritises only the selected preview and skips the demo iframe", () => {
  const root = source("src/app/layout.tsx");
  const home = source("src/app/page.tsx");
  const hero = source("src/components/landing/HeroPhonePreview.tsx");
  assert.doesNotMatch(root + home, /keepsake-spread\.webp/);
  assert.match(home, /<HeroPhonePreview/);
  assert.match(hero, /priority=\{active === 0\}/);
  assert.doesNotMatch(hero, /<iframe/);
  for (const image of hero.matchAll(/(?:cover|photo): "([^"]+)"/g)) {
    assert.ok(existsSync(new URL("../public" + image[1], import.meta.url)), image[1]);
  }
});

test("home and catalogue use the checkout prices and per-template URLs", () => {
  for (const path of ["src/app/page.tsx", "src/app/templates/page.tsx"]) {
    const page = source(path);
    assert.match(page, /mainEntity: templateList\(/);
    assert.doesNotMatch(page, /price: "(49|59|69)"/);
  }
  const list = source("src/lib/template-list.ts");
  assert.match(list, /isWeddingTemplate\(template.id\) \? WEDDING_BASE_PRICE : BASE_PRICE/);
  assert.match(list, /"\/templates\/" \+ template.id/);
});

test("private user surprise pages retain noindex and nofollow", () => {
  const surprise = source("src/app/s/[slug]/page.tsx");
  assert.match(surprise, /robots: \{ index: false, follow: false \}/);
});
