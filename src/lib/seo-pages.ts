import { TemplateId } from "@/types/website";

export type SeoLandingSlug =
  | "gift-for-girlfriend"
  | "gift-for-wife"
  | "valentines-day-gift"
  | "birthday-gift-for-girlfriend"
  | "anniversary-gift-for-wife"
  | "digital-wedding-invitation-india"
  | "unique-gift-under-100";

export interface SeoLandingConfig {
  slug: SeoLandingSlug;
  breadcrumbLabel: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  intro: string;
  primaryTemplate: TemplateId;
  secondaryTemplate: TemplateId;
  sections: { heading: string; paragraphs: string[] }[];
  highlights: string[];
  faqs: { q: string; a: string }[];
}

export const SEO_LANDING_PAGES: Record<SeoLandingSlug, SeoLandingConfig> = {
  "gift-for-girlfriend": {
    slug: "gift-for-girlfriend",
    breadcrumbLabel: "Gift for Girlfriend",
    title: "Unique Gift for Girlfriend — Personalised Love Website | LoveLink",
    description:
      "Surprise her with a private love-letter website featuring your photos, 60-second recorded voice note, and printable QR card. Starts at ₹49, no subscription.",
    eyebrow: "Thoughtful Digital Keepsake • From ₹49",
    h1: "A Unique Gift for Your Girlfriend Made From Your Own Words",
    intro:
      "Flowers fade in a few days and generic gift boxes rarely say what you actually feel. LoveLink helps you turn your favourite couple photos, an honest letter, and a 60-second recording of your real voice into a private keepsake website built just for her.",
    primaryTemplate: "reasons",
    secondaryTemplate: "proposal",
    sections: [
      {
        heading: "Why a Personalised Keepsake Website Beats Ordinary Gifts",
        paragraphs: [
          "Most gifts for a girlfriend are bought off a shelf and forgotten by next month. What stays with her is hearing your voice say the things you usually keep inside, seeing the photos you quietly saved, and reading a letter written only for her.",
          "With LoveLink, she opens a deep burgundy velvet screen sealed with a wax-style cotton-paper envelope. When she taps to unfold it, your personal dedication appears alongside your photos and an animated waveform player carrying your 60-second voice note.",
          "Whether you live in the same city or are managing a long-distance relationship, she receives a private link she can revisit whenever she misses you — plus 3 high-resolution PNG QR keepsake cards you can print locally and slip inside flowers, chocolates, or a handwritten card.",
        ],
      },
      {
        heading: "How to Build Her Gift in Minutes",
        paragraphs: [
          "Start by picking a layout that fits your moment: the Reasons I Love You Love Jar lets her pull reason after reason to smile, the 3D Flip-Page Photo Album turns your snapshots into a digital book, and the Love Story Timeline traces your milestones from your first chat to today.",
          "Upload up to 5 favourite photos in the ₹49 base plan (or add up to 20 photos in +₹10 packs of 5), type your letter, and record your 60-second voice note right in your browser. You can preview the live build at every step before paying.",
          "Privacy comes built in: every user-created /s/ page is excluded from Google search (noindex, nofollow), and you can add a +₹10 Secret Password Lock or a +₹10 custom /s/your-name URL during checkout. Need to update a photo or delete the page later? You stay in control anytime at /manage.",
        ],
      },
    ],
    highlights: [
      "60-second personal voice note recorded in browser",
      "5 photos included free (expandable up to 20 photos)",
      "3 luxury PNG QR keepsake cards included free",
      "Private by default + optional ₹10 password lock",
    ],
    faqs: [
      {
        q: "How much does a LoveLink gift for my girlfriend cost?",
        a: "The base keepsake website starts at ₹49 one-time with no subscription. Optional add-ons are +₹10 for a custom URL, +₹10 for a secret password lock, and +₹10 per pack of 5 extra photos.",
      },
      {
        q: "Will anyone else find our page on Google?",
        a: "No. Every customer keepsake page at /s/ is set to noindex, nofollow, and you can add a password lock so only she can open it.",
      },
      {
        q: "Do you ship the QR card to my house?",
        a: "No, LoveLink is 100% digital. You download 3 print-ready PNG QR cards immediately after checkout to share on WhatsApp or print at a local shop.",
      },
    ],
  },
  "gift-for-wife": {
    slug: "gift-for-wife",
    breadcrumbLabel: "Gift for Wife",
    title: "Heartfelt Gift for Wife — Personalised Keepsake Site | LoveLink",
    description:
      "Celebrate your wife with a private love-letter website, 3D flip-page photo album, 60-second voice note, and printable QR keepsake card starting at ₹49.",
    eyebrow: "Made for Milestones & Everyday Appreciation",
    h1: "A Heartfelt Gift for Your Wife That Holds Your Story Together",
    intro:
      "After marriage, daily routines often leave little time to pause and tell your wife how deeply you appreciate her. LoveLink lets you gather your favourite memories, a thoughtful letter, and a 60-second voice message into a quiet, private website she can keep and revisit anytime.",
    primaryTemplate: "gallery",
    secondaryTemplate: "timeline",
    sections: [
      {
        heading: "Turn Years of Shared Photos Into a Living Keepsake",
        paragraphs: [
          "Hundreds of special moments end up buried in phone galleries — wedding mornings, festival selfies, quiet coffee dates, and family trips. Our 3D Flip-Page Photo Album and Love Story Timeline templates bring those photographs back into a dedicated book made exclusively for your wife.",
          "She starts at a wax-sealed envelope addressed to her, then turns through crisp WebP pages with your personal captions while listening to your 60-second recorded voice note. Unlike social media posts that sit in public feeds, your LoveLink page is completely private.",
          "Want to pair it with a physical surprise? Download one of the 3 included luxury PNG QR cards (Burgundy Velvet, Cream Wax Seal, or Blush Linen), print it out, and place it beside her morning tea or inside a gift hamper.",
        ],
      },
      {
        heading: "Simple One-Time Pricing With Full Privacy Control",
        paragraphs: [
          "Personal keepsakes start at ₹49 one-time — no monthly subscriptions or hidden renewal charges. The base plan includes 5 photos, your 60-second voice recording, and 3 downloadable QR cards. Need more space for wedding and family photos? Expand up to 20 photos in +₹10 packs of 5.",
          "You can also personalise the web address (for example /s/for-my-wife) for +₹10, or protect the entire page with a secret passcode for +₹10. Every customer page is marked noindex, nofollow, and you can edit photos or delete the site anytime from /manage.",
        ],
      },
    ],
    highlights: [
      "3D flip-page photo album & chapter timeline options",
      "Wax-sealed cotton-paper envelope opening",
      "60-second personal voice message player",
      "Editable or deletable anytime via /manage",
    ],
    faqs: [
      {
        q: "Which template works best as a gift for my wife?",
        a: "The 3D Flip-Page Photo Album (gallery) and Love Story Timeline (timeline) are ideal for celebrating years together, while Reasons I Love You lets you list everyday moments you cherish.",
      },
      {
        q: "Can I add more than 5 photos of our marriage and trips?",
        a: "Yes. Five photos are included in the ₹49 base order, and you can add up to 20 photos in +₹10 packs of 5.",
      },
      {
        q: "Can I edit the letter or photos after publishing?",
        a: "Yes. Use your private edit link from your confirmation email or visit /manage anytime.",
      },
    ],
  },
  "valentines-day-gift": {
    slug: "valentines-day-gift",
    breadcrumbLabel: "Valentine's Day Gift",
    title: "Valentine's Day Gift Website & Proposal Link | LoveLink",
    description:
      "Create a luxury Velvet Rose & Candlelight Valentine's Day gift website with 3D swinging doors, your love letter, couple photos, 60s voice note & QR card. Starts at ₹49.",
    eyebrow: "Velvet Rose & Candlelight • Instant Delivery",
    h1: "A Personalised Valentine's Day Gift Website She Will Actually Keep",
    intro:
      "Skip last-minute chocolates and generic greeting cards this Valentine's Day. Build a private, interactive Velvet Rose & Candlelight Valentine website with 3D swinging palace doors, your own photos, a heartfelt letter, and your 60-second voice note — ready in minutes starting at ₹49.",
    primaryTemplate: "proposal",
    secondaryTemplate: "reasons",
    sections: [
      {
        heading: "Say 'Be My Valentine' or 'Will You Marry Me?' in Luxury Style",
        paragraphs: [
          "Our Velvet Rose & Candlelight Valentine template opens on 3D crimson-velvet embossed doors sealed with gold. Once she taps to open, the doors swing wide to reveal a candlelit rose-garden terrace, drifting rose petals, your open-book couple spread, and an interactive audio player carrying your recorded voice.",
          "At the heart of the page, an interactive 'Will You Be My Valentine Forever?' prompt turns the ask into an unforgettable memory — the 'Maybe...?' button playfully dodges away while tapping 'Yes, Always!' fills the screen with celebratory confetti.",
          "Prefer something tender and reflective? Choose the Reasons I Love You Love Jar so your partner can tap through personal notes all week long, or build a Hanging Fairy-Light Love Story Timeline of your favourite dates.",
        ],
      },
      {
        heading: "Share Online or Print Your Velvet Valentine QR Card",
        paragraphs: [
          "Even if you are miles apart on February 14, you can send your private LoveLink URL on WhatsApp at midnight. Meeting in person? Download your printable Burgundy Velvet QR keepsake card (plus Cream Wax Seal & Blush Linen PNGs), print it locally, and tuck it into a rose bouquet.",
          "Every order starts at ₹49 one-time with 5 photos, your 60-second voice note, downloadable keepsake book spread, and 3 QR card designs. Optional upgrades include a custom /s/ link (+₹10), a Secret Password Lock (+₹10), and extra 5-photo packs (+₹10 each, up to 20 photos).",
        ],
      },
    ],
    highlights: [
      "3D swinging crimson-velvet doors + candlelit hero",
      "Playful runaway 'No' button + confetti on 'Yes'",
      "60s voice note + downloadable PNG keepsake book & QR cards",
      "Noindex privacy by default & optional ₹10 passcode",
    ],
    faqs: [
      {
        q: "Can I use LoveLink for a Valentine's Day proposal?",
        a: "Yes! Our Proposal template is designed specifically for 'Be My Valentine?' and 'Will You Marry Me?' asks, complete with an open-book letter and interactive Yes/No moment.",
      },
      {
        q: "What if I am ordering at the last minute on Valentine's Day?",
        a: "LoveLink delivers instantly. As soon as you complete checkout, your live link and downloadable PNG QR cards are ready immediately.",
      },
      {
        q: "Is there any monthly subscription?",
        a: "No. Every LoveLink is a one-time payment starting at ₹49.",
      },
    ],
  },
  "birthday-gift-for-girlfriend": {
    slug: "birthday-gift-for-girlfriend",
    breadcrumbLabel: "Birthday Gift for Girlfriend",
    title: "Birthday Gift for Girlfriend — Interactive Surprise Site | LoveLink",
    description:
      "Send a birthday surprise website for your girlfriend with candlelit cake blowout, wish lanterns, 60-second voice note, and printable QR card from ₹49.",
    eyebrow: "Midnight Birthday Surprise • Instant Link",
    h1: "A Midnight Birthday Gift for Your Girlfriend She Can Revisit Forever",
    intro:
      "At 12:00 AM on her birthday, a simple 'Happy Birthday' WhatsApp message disappears under dozens of texts. Give her a private birthday surprise website with candlelit cake wishes, floating lanterns, your favourite photos, and a 60-second voice note recorded by you.",
    primaryTemplate: "birthday",
    secondaryTemplate: "gallery",
    sections: [
      {
        heading: "What She Experiences When She Opens Her Birthday Link",
        paragraphs: [
          "The moment she taps your private link or scans the QR card on her birthday cake box, she enters a warm keepsake sealed with her name. Breaking the seal reveals your handwritten-style birthday letter and your 60-second voice message.",
          "Next, our Birthday Surprise template lets her interactively blow out glowing birthday candles and release floating wish lanterns right on her phone screen — creating a celebratory moment even if you cannot be in the same room at midnight.",
          "Below the celebration, your favourite couple photos appear in fast-loading WebP format so she can relive your best memories together.",
        ],
      },
      {
        heading: "Built for Long-Distance & In-Person Birthday Celebrations",
        paragraphs: [
          "Whether you are surprising her across cities or handing her a bouquet in person, you receive both a private shareable URL and 3 downloadable PNG QR keepsake cards immediately after payment.",
          "Everything starts at ₹49 one-time (5 photos + 60s voice note + 3 PNG QR cards). You can optionally add a custom /s/happy-birthday-name URL (+₹10), a secret password lock (+₹10), or extra 5-photo packs (+₹10 each up to 20 photos).",
        ],
      },
    ],
    highlights: [
      "Interactive candlelit cake blowout & wish lanterns",
      "60-second birthday voice wish recorded by you",
      "Instant midnight-ready link & 3 PNG QR cards",
      "Starts at ₹49 one-time with zero subscriptions",
    ],
    faqs: [
      {
        q: "How quickly is the birthday website ready after I pay?",
        a: "Immediately. Your live birthday link and 3 PNG QR cards are generated as soon as checkout completes.",
      },
      {
        q: "Can I record myself singing or wishing her happy birthday?",
        a: "Yes! Every order includes a 60-second real-time voice recorder inside the builder, and you can listen back before publishing.",
      },
      {
        q: "Can I preview how the birthday site looks before paying?",
        a: "Yes. You can open the live birthday demo anytime and also preview your own build at every step of the creator.",
      },
    ],
  },
  "anniversary-gift-for-wife": {
    slug: "anniversary-gift-for-wife",
    breadcrumbLabel: "Anniversary Gift for Wife",
    title: "Anniversary Gift for Wife — Love Story Timeline Site | LoveLink",
    description:
      "Celebrate your wedding anniversary with a private love story timeline website, couple photos, 60-second voice note, and downloadable QR card starting at ₹49.",
    eyebrow: "Celebrate Your Milestones Together",
    h1: "An Anniversary Gift for Your Wife That Tells Your Whole Story",
    intro:
      "Every anniversary is a reminder of how many small moments brought you here. Instead of another predictable gift, build a private LoveLink timeline website tracing your journey from the day you met to today — complete with photos, a letter, and your 60-second voice note.",
    primaryTemplate: "timeline",
    secondaryTemplate: "gallery",
    sections: [
      {
        heading: "Relive Your First Meet, Wedding & Favourite Trips",
        paragraphs: [
          "Our Love Story Timeline template is crafted for couples who want to look back on their chapters together. You can highlight your first conversation, your wedding day, your favourite trips, and a heartfelt promise for the years ahead.",
          "When your wife opens the link, she starts at a wax-sealed velvet envelope addressed to her, then scrolls through your milestones paired with your photographs and a 60-second voice recording in your own voice.",
          "If you prefer a photo-first layout, our 3D Flip-Page Photo Album lets her turn through your favourite memories like a real keepsake book.",
        ],
      },
      {
        heading: "Private, Editable & Ready in Minutes From ₹49",
        paragraphs: [
          "Your anniversary page is unlisted and marked noindex, nofollow so search engines never index your personal photos or letter. Add a +₹10 Secret Password Lock if you want only your wife to unlock it with an anniversary date passcode.",
          "Right after checkout (₹49 base with 5 photos, expandable up to 20 photos in +₹10 packs), you get your live link and 3 downloadable PNG QR cards ready to share or print.",
        ],
      },
    ],
    highlights: [
      "Chapter-by-chapter love story timeline layout",
      "60-second personal voice note + wax-sealed intro",
      "Optional anniversary passcode lock (+₹10)",
      "3 printable PNG QR keepsake cards included",
    ],
    faqs: [
      {
        q: "Which template is best for a 1st or 5th wedding anniversary?",
        a: "Love Story Timeline is ideal for telling your journey milestone by milestone, while Flip-Page Photo Album is great when you want to showcase up to 20 photos.",
      },
      {
        q: "Can I use our anniversary date as a password?",
        a: "Yes! Enable the +₹10 Secret Password Lock during checkout and set any passcode you like.",
      },
      {
        q: "Can I edit or remove the anniversary page later?",
        a: "Yes, you can update text, photos, or permanently delete your website anytime via /manage.",
      },
    ],
  },
  "digital-wedding-invitation-india": {
    slug: "digital-wedding-invitation-india",
    breadcrumbLabel: "Digital Wedding Invitation India",
    title: "Royal Indian Wedding Invitation Website with RSVP & QR | LoveLink",
    description:
      "Create a royal digital wedding invitation in India with Haldi, Sangeet, Shubh Vivah/Nikah schedule, Google Maps venue, WhatsApp RSVP, and QR card from ₹199.",
    eyebrow: "Shubh Vivah • Nikah • Engagement • Reception",
    h1: "Royal Digital Wedding Invitation in India With Schedule, Map & RSVP",
    intro:
      "Traditional PDF wedding cards get buried in WhatsApp chats and never update when timings or directions change. LoveLink gives Indian couples and families a regal, mobile-friendly wedding invitation website with ceremony schedules, Google Maps navigation, WhatsApp RSVP, and a downloadable QR card.",
    primaryTemplate: "wedding",
    secondaryTemplate: "gallery",
    sections: [
      {
        heading: "Built for Haldi, Mehendi, Sangeet, Shubh Vivah & Nikah",
        paragraphs: [
          "Indian weddings span multiple joyful celebrations across days and venues. Our Royal Wedding Invitation template lets you list each ceremony — Haldi & Chooda, Mehendi & Sangeet Night, Shubh Vivah or Nikah, and Grand Reception — with individual dates, exact start times, venue names, and dress code notes.",
          "At the top of the invitation, guests see a royal crest, parents' blessing lines, the bride and groom portrait medallion, and a live countdown timer ticking down to your wedding hour.",
        ],
      },
      {
        heading: "One-Tap Google Maps, WhatsApp RSVP & Printable QR Card",
        paragraphs: [
          "Never answer 'send location pin' twenty times on wedding morning. Paste your exact Google Maps share link so guests can open turn-by-turn directions in one tap, alongside airport and railway arrival notes.",
          "Guests can also confirm their attendance directly through WhatsApp RSVP, browse your pre-wedding couple photo gallery, and receive your printable PNG QR wedding invitation card — ideal for sharing on family WhatsApp groups or printing onto mithai boxes. Starts at ₹199 one-time with optional +₹10 custom /s/bride-weds-groom URL.",
        ],
      },
    ],
    highlights: [
      "Custom Haldi, Mehendi, Sangeet, Shubh Vivah / Nikah & Reception times",
      "Live wedding countdown + bride & groom portrait medallion",
      "Exact Google Maps venue link & travel arrival notes",
      "WhatsApp RSVP + downloadable royal QR invitation card",
    ],
    faqs: [
      {
        q: "Does the wedding template work for Hindu, Muslim, and Christian ceremonies?",
        a: "Yes. You can customise the ceremony occasion title (Shubh Vivah, Nikah, Wedding Ceremony, Engagement, or Grand Reception), blessing line, and all ceremony timings.",
      },
      {
        q: "Can guests get exact Google Maps directions from the invite?",
        a: "Yes. Paste your Google Maps venue link in the wedding builder and guests can open directions or copy the full address in one tap.",
      },
      {
        q: "How much does a digital wedding invitation website cost?",
        a: "It starts at ₹199 one-time with no subscription, including ceremony schedule, countdown, map, WhatsApp RSVP, 5 gallery photos, and downloadable QR cards.",
      },
    ],
  },
  "unique-gift-under-100": {
    slug: "unique-gift-under-100",
    breadcrumbLabel: "Unique Gift Under ₹100",
    title: "Unique Romantic Gift Under ₹100 in India | LoveLink",
    description:
      "Looking for a meaningful, unique gift under ₹100? Create a private love-letter website with photos, a 60-second voice note, and 3 PNG QR cards starting at ₹49.",
    eyebrow: "Starts at ₹49 • Complete Package ₹69",
    h1: "The Most Personal Unique Gift Under ₹100 in India",
    intro:
      "You do not need an expensive budget to make someone feel truly seen. Starting at just ₹49 (and only ₹69 even with both a custom link and secret password lock), LoveLink turns your own words, photos, and 60-second voice note into a private interactive keepsake.",
    primaryTemplate: "proposal",
    secondaryTemplate: "reasons",
    sections: [
      {
        heading: "Why ₹49 Feels Worth Far More Than Store-Bought Gifts",
        paragraphs: [
          "Most gifts under ₹100 look generic because anyone could buy the same item. LoveLink is different because the emotional value comes from you — your inside jokes, your chosen photographs, and a 60-second recording of your voice.",
          "Every ₹49 personal keepsake order includes your choice of 5 interactive templates (Proposal, Birthday, Flip-Page Album, Reasons Love Jar, or Story Timeline), up to 5 photos, your voice note, and 3 downloadable PNG QR keepsake cards.",
        ],
      },
      {
        heading: "Transparent ₹49 / ₹59 / ₹69 Pricing — No Subscriptions",
        paragraphs: [
          "Want to personalise your URL (like /s/aarav-loves-priya)? Add it for +₹10. Want a Secret Password Lock so only your partner can unlock the page? Add it for +₹10. Even with both add-ons together, your total stays ₹69 one-time — comfortably under ₹100.",
          "Need more photos? Add packs of 5 extra photos for +₹10 per pack (up to 20 photos). Everything is delivered instantly after checkout, with full edit and delete control anytime via /manage.",
        ],
      },
    ],
    highlights: [
      "Base keepsake website starts at just ₹49 one-time",
      "Custom /s/ link (+₹10) & Password Lock (+₹10) = ₹69 total",
      "60s personal voice note & 3 PNG QR cards included free",
      "Instant delivery with zero shipping wait",
    ],
    faqs: [
      {
        q: "Is there any hidden fee beyond ₹49?",
        a: "No. ₹49 covers one complete keepsake website with 5 photos, 60s voice note, and 3 PNG QR cards. Add-ons (+₹10 custom link, +₹10 password lock, +₹10 per 5 extra photos) are completely optional.",
      },
      {
        q: "Which templates are available at ₹49?",
        a: "The five personal keepsake templates start at ₹49. Wedding invitation templates start at ₹199.",
      },
      {
        q: "Can I preview my gift before paying ₹49?",
        a: "Yes. You can preview live demos and also preview your own customised site at every step of the builder.",
      },
    ],
  },
};
