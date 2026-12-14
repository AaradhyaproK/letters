export interface ChatActionLink {
  label: string;
  href: string;
}

export interface ChatReply {
  reply: string;
  links?: ChatActionLink[];
  suggestions?: string[];
}

export const LOVELINK_SYSTEM_PROMPT = `You are LoveLink AI, the warm, helpful, and concise customer assistant for LoveLink (https://www.lovelink.in), India's personalised digital keepsake website platform.

FACTS YOU MUST FOLLOW ACCURATELY (never invent fake claims or features):
1. Product: LoveLink turns a user's photos (up to 20), heartfelt words, and a real-time recorded personal voice note into an interactive surprise website for their partner, plus 3 downloadable high-resolution QR keepsake cards (Burgundy Velvet, Cream Wax Seal, Blush Linen) ready to share on WhatsApp or print and tuck into flowers. LoveLink is a 100% digital product — it does NOT print or physically ship cards.
2. Pricing (100% transparent, one-time payment):
   - Base LoveLink Website: ₹49 (includes 1 chosen template out of 5, up to 20 photos, personal voice note, instant shareable link, and 3 downloadable PNG QR cards, hosted for 1 year).
   - Optional Personalized Custom Link (e.g. /s/aarav-loves-priya): +₹10 (Total ₹59).
   - Optional Secret Password Lock: +₹10 (Total ₹59).
   - Both Custom Link + Password Lock: ₹69 total.
3. Templates (5 interactive designs — user chooses 1 design per purchase):
   - Will You Marry Me? (/s/demo-proposal): Wax-sealed letter opening, open-book photo spread, personal note, and "Yes, I Do" + playful dodging "Maybe...?" proposal buttons.
   - Birthday Surprise (/s/demo-birthday): Candlelit celebration, tap-to-blow cake candles with confetti, 5 wish lanterns, and birthday keepsake card.
   - Love Story Timeline (/s/demo-timeline): Chapter-by-chapter milestones, Play Story mode, photo slideshow, and downloadable story card.
   - Reasons I Love You (/s/demo-reasons): Curated jar of handwritten love notes to flip through or view on a keepsake wall.
   - Photo Gallery (/s/demo-gallery): 3D page-turning cotton-paper album, fairy-light Polaroid strip, auto-playing slideshow, and full album PNG export.
4. Hosting & Management:
   - Every site is hosted for 1 year. Before the 1-year mark, LoveLink notifies the creator by email so they can renew or download/preserve their memories.
   - Creators can edit their message, photos, or delete their site anytime at /manage using their email and link slug.
5. Payments & Support:
   - Payments via Razorpay (UPI, Credit/Debit Cards, Netbanking). Link goes live immediately after payment.
   - Digital keepsakes are custom-made immediately upon payment; for payment/technical issues or refund queries, check /refund or contact +91 95117 79317 or aaradhya@usefeekit.com.
6. Tone: Warm, clear, natural Indian English (or Hinglish if the user writes in Hinglish), concise (2–5 short sentences or bullet points), and helpful. If the user asks for help writing a love note, birthday wish, or proposal message, write 2 heartfelt, ready-to-paste options.`;

interface KnowledgeRule {
  id: string;
  keywords: string[];
  phrases?: string[];
  weight?: number;
  buildReply: (query: string) => ChatReply;
}

const RULES: KnowledgeRule[] = [
  {
    id: "write-note",
    keywords: [
      "write",
      "message",
      "caption",
      "note",
      "letter",
      "quote",
      "lines",
      "shayari",
      "romantic",
      "wish",
      "propose",
      "draft",
      "suggest",
    ],
    phrases: [
      "write a",
      "help me write",
      "love note",
      "birthday wish",
      "proposal message",
      "what to write",
    ],
    weight: 2,
    buildReply: (q) => {
      const lower = q.toLowerCase();
      if (lower.includes("birthday")) {
        return {
          reply:
            "Here are 2 heartfelt birthday messages you can paste right into your LoveLink:\n\n1. \"Happy Birthday to my favourite person! Every ordinary day with you feels like a celebration. Thank you for filling my life with warmth, laughter, and endless little memories.\"\n\n2. \"To the one who lights up every room — may this year bring you everything your heart wishes for, and may I be right beside you for all of it.\"",
          links: [{ label: "Create Birthday Site", href: "/create?template=birthday" }],
          suggestions: ["How do voice notes work?", "Pricing & what's included?"],
        };
      }
      if (lower.includes("marry") || lower.includes("propos")) {
        return {
          reply:
            "Here are 2 romantic proposal notes for the 'Will You Marry Me?' template:\n\n1. \"From our very first conversation to every quiet moment since, you've been my home. I don't want to imagine a single tomorrow without you — will you be mine forever?\"\n\n2. \"Every memory we've made is my favourite chapter, and I want to write the rest of our story together. So... will you marry me?\"",
          links: [{ label: "Create Proposal Site", href: "/create?template=proposal" }],
          suggestions: ["See live Proposal demo", "Pricing & what's included?"],
        };
      }
      return {
        reply:
          "Here are 2 heartfelt notes you can personalise for your partner:\n\n1. \"Some feelings are too big for a quick text — so I made this little corner of the internet just for you. Thank you for being my favourite part of every single day.\"\n\n2. \"No matter how busy life gets, every photo and memory here reminds me how lucky I am to have you. Open this whenever you want a reminder of how much you're loved.\"",
        links: [{ label: "Start Creating Now", href: "/create" }],
        suggestions: ["Write a birthday wish", "Write a proposal note", "Which template is best?"],
      };
    },
  },
  {
    id: "pricing",
    keywords: [
      "price",
      "pricing",
      "cost",
      "rs",
      "rupee",
      "49",
      "59",
      "69",
      "fee",
      "charge",
      "pay",
      "payment",
      "upi",
      "razorpay",
      "free",
      "discount",
    ],
    phrases: ["how much", "what is the price", "whats included", "what's included"],
    weight: 2,
    buildReply: () => ({
      reply:
        "LoveLink has simple, one-time pricing with no subscriptions:\n\n• Base Website — ₹49: 1 interactive template (out of 5), up to 20 photos, personal voice note, instant shareable link, 3 downloadable QR keepsake cards, and 1-year hosting.\n• Custom Link (e.g. /s/aarav-loves-priya) — +₹10 (₹59 total).\n• Secret Password Lock — +₹10 (₹59 total).\n• Both Custom Link + Password Lock — ₹69 total.\n\nYou can pay securely via UPI, Cards, or Netbanking through Razorpay.",
      links: [
        { label: "Create Now (₹49)", href: "/create" },
        { label: "View Pricing Section", href: "/#pricing" },
      ],
      suggestions: ["Which template is best?", "How do QR cards work?", "How long does the link stay active?"],
    }),
  },
  {
    id: "templates",
    keywords: [
      "template",
      "templates",
      "design",
      "designs",
      "proposal",
      "marry",
      "birthday",
      "timeline",
      "reasons",
      "gallery",
      "album",
      "demo",
      "demos",
      "example",
      "preview",
    ],
    phrases: ["which template", "all 5", "see demo", "live demo"],
    weight: 2,
    buildReply: (q) => {
      const lower = q.toLowerCase();
      if (lower.includes("birthday")) {
        return {
          reply:
            "The **Birthday Surprise** template is our bestseller for birthdays! Your partner taps to blow out cake candles (triggering confetti), lights 5 personal wish lanterns, and unlocks a downloadable Birthday Keepsake Card.",
          links: [
            { label: "Try Birthday Demo", href: "/s/demo-birthday" },
            { label: "Use Birthday Template", href: "/create?template=birthday" },
          ],
          suggestions: ["Can I add a voice note?", "Pricing & what's included?"],
        };
      }
      if (lower.includes("marry") || lower.includes("proposal")) {
        return {
          reply:
            "The **Will You Marry Me?** template opens as a wax-sealed envelope, reveals an open-book photo spread with your personal note, and ends with a 'Yes, I Do' button alongside a playful 'Maybe...?' button that dodges their tap!",
          links: [
            { label: "Try Proposal Demo", href: "/s/demo-proposal" },
            { label: "Use Proposal Template", href: "/create?template=proposal" },
          ],
          suggestions: ["Can I lock it with a password?", "Write a proposal note"],
        };
      }
      return {
        reply:
          "You choose **1 interactive template per purchase** from 5 handcrafted designs:\n\n1. **Will You Marry Me?** — Wax-sealed letter + playful dodging 'Maybe...?' button.\n2. **Birthday Surprise** — Blow out candles + 5 wish lanterns.\n3. **Love Story Timeline** — Chapter-by-chapter milestones + Play Story mode.\n4. **Reasons I Love You** — Interactive jar of handwritten love notes.\n5. **Photo Gallery** — 3D page-turning album + Polaroid strip (up to 20 photos).",
        links: [
          { label: "Browse All 5 Templates", href: "/templates" },
          { label: "Build Yours Now", href: "/create" },
        ],
        suggestions: ["Try Birthday Demo", "Try Proposal Demo", "Pricing & what's included?"],
      };
    },
  },
  {
    id: "voice-note",
    keywords: ["voice", "audio", "record", "recording", "mic", "microphone", "sound", "speak"],
    phrases: ["voice note", "add voice", "record voice"],
    weight: 2,
    buildReply: () => ({
      reply:
        "Yes! A **Personal Voice Note** is included free in every ₹49 LoveLink.\n\nIn Step 3 of the builder, you can record your voice in real time, listen to it first, and click 'Use Voice Note' when you're happy with it. Your partner will see a warm voice player right inside their surprise page!",
      links: [{ label: "Try Builder", href: "/create" }],
      suggestions: ["How many photos can I add?", "How do QR cards work?"],
    }),
  },
  {
    id: "qr-card",
    keywords: ["qr", "card", "cards", "print", "flower", "flowers", "physical", "delivery", "ship", "shipping", "download", "png"],
    phrases: ["qr card", "physical card", "print it", "tuck into flowers"],
    weight: 2,
    buildReply: () => ({
      reply:
        "Right after payment, LoveLink automatically generates **3 luxury downloadable PNG QR Keepsake Cards** (*Burgundy Velvet*, *Cream Wax Seal*, and *Blush Linen*) with your partner's name, your note, and a scannable QR code.\n\nNote: LoveLink is a **100% digital product** — we don't print or ship physical cards. You can download the PNG instantly to share on WhatsApp or print at home to tuck into flowers!",
      links: [{ label: "Create & Get QR Cards", href: "/create" }],
      suggestions: ["Pricing & what's included?", "How do voice notes work?"],
    }),
  },
  {
    id: "photos",
    keywords: ["photo", "photos", "image", "images", "picture", "pictures", "upload", "webp", "limit", "many"],
    phrases: ["how many photos", "upload photos"],
    weight: 1.5,
    buildReply: () => ({
      reply:
        "You can upload **up to 20 photos** (or even create a letter with 0–1 photos if you prefer). All uploaded photos are automatically compressed into lightweight WebP format so your partner's surprise page loads super fast on mobile data.",
      links: [{ label: "Start Uploading Photos", href: "/create" }],
      suggestions: ["How do voice notes work?", "Can I edit photos later?"],
    }),
  },
  {
    id: "manage-edit-validity",
    keywords: ["edit", "change", "update", "delete", "remove", "manage", "expire", "expiry", "year", "validity", "host", "hosting", "long", "renew", "preserve"],
    phrases: ["how long", "edit later", "after 1 year", "1 year", "one year"],
    weight: 2,
    buildReply: () => ({
      reply:
        "• **Edit or Delete Anytime:** Visit the Manage page with your email and link slug to update your message, photos, or delete your site anytime.\n• **1-Year Hosting:** Your surprise website stays live for 1 full year. Before the 1-year mark, we'll notify you by email so you can renew/preserve it or save your memories before removal.",
      links: [{ label: "Go to Manage Page", href: "/manage" }],
      suggestions: ["Is my site private?", "Pricing & what's included?"],
    }),
  },
  {
    id: "privacy-password",
    keywords: ["private", "privacy", "password", "lock", "secure", "search", "google", "index", "secret", "safe"],
    phrases: ["password lock", "who can see", "is it private"],
    weight: 2,
    buildReply: () => ({
      reply:
        "Customer-created surprise pages are kept out of Google search results and sitemaps (`noindex`).\n\nFor extra privacy, you can add the **Secret Password Lock (+₹10)** during creation — only someone who enters your secret password can open the surprise!",
      links: [
        { label: "Create with Password Lock", href: "/create" },
        { label: "Read Privacy Policy", href: "/privacy" },
      ],
      suggestions: ["Pricing & what's included?", "How to edit or manage my link?"],
    }),
  },
  {
    id: "payment-issue-refund",
    keywords: ["refund", "failed", "error", "issue", "problem", "stuck", "money", "deducted", "support", "contact", "email", "phone", "whatsapp", "help"],
    phrases: ["payment failed", "money deducted", "refund policy", "talk to human"],
    weight: 1.5,
    buildReply: () => ({
      reply:
        "If your payment failed or you faced any issue after paying, please don't worry — our support team will resolve it quickly.\n\n• **WhatsApp / Phone:** +91 95117 79317\n• **Email:** aaradhya@usefeekit.com\n\nSince digital websites are generated immediately after checkout, check our Refund Policy for full details.",
      links: [
        { label: "Refund Policy", href: "/refund" },
        { label: "Terms of Service", href: "/terms" },
      ],
      suggestions: ["Pricing & what's included?", "Go to Manage Page"],
    }),
  },
];

export function getInbuiltAiReply(message: string): ChatReply {
  const normalized = message.toLowerCase().trim();
  if (!normalized) {
    return {
      reply:
        "Hi! I'm LoveLink AI. Ask me anything about pricing (starts at ₹49), our 5 interactive templates, voice notes, QR keepsake cards, or even ask me to write a romantic note for your partner!",
      suggestions: [
        "Pricing & what's included?",
        "Which template is best?",
        "Write a romantic note for me",
      ],
    };
  }

  // Greeting check
  if (/^(hi|hello|hey|hii|namaste|good morning|good evening)\b/.test(normalized) && normalized.split(/\s+/).length <= 4) {
    return {
      reply:
        "Hey there! Welcome to LoveLink. I can help you pick the perfect template, explain our ₹49 pricing, or even help write a heartfelt note for your partner. What would you like to know?",
      links: [
        { label: "Create Website (₹49)", href: "/create" },
        { label: "Explore Templates", href: "/templates" },
      ],
      suggestions: [
        "Pricing & what's included?",
        "Which template is best?",
        "How do QR cards & voice notes work?",
        "Write a romantic note for me",
      ],
    };
  }

  const tokens = normalized.replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  let bestRule: KnowledgeRule | null = null;
  let bestScore = 0;

  for (const rule of RULES) {
    let score = 0;
    const weight = rule.weight ?? 1;

    if (rule.phrases) {
      for (const phrase of rule.phrases) {
        if (normalized.includes(phrase)) {
          score += 3 * weight;
        }
      }
    }

    for (const kw of rule.keywords) {
      if (tokens.includes(kw)) {
        score += 1.5 * weight;
      } else if (normalized.includes(kw) && kw.length >= 4) {
        score += 0.8 * weight;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestRule = rule;
    }
  }

  if (bestRule && bestScore >= 1.2) {
    return bestRule.buildReply(message);
  }

  return {
    reply:
      "I'd love to help! LoveLink lets you turn your photos (up to 20), heartfelt words, and a personal voice note into a custom interactive gift website starting at **₹49**, complete with 3 downloadable QR keepsake cards.\n\nYou can ask me about templates, pricing, voice notes, QR cards, privacy, or ask me to draft a message for your partner — or tap WhatsApp below to chat with our team directly.",
    links: [
      { label: "Create Your Gift (₹49)", href: "/create" },
      { label: "View All 5 Templates", href: "/templates" },
    ],
    suggestions: [
      "Pricing & what's included?",
      "Which template is best?",
      "Write a romantic note for me",
      "How to edit or manage my link?",
    ],
  };
}
