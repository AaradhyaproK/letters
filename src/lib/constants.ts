import { PricingPlan, TemplateMeta, WebsiteData } from "@/types/website";

export const TEMPLATES: TemplateMeta[] = [
  {
    id: "proposal",
    name: "Will You Marry Me?",
    tagline: "Playful & unforgettable proposal",
    description:
      "Opens as a wax-sealed letter, reveals your open-book photo spread and personal note, and ends with a \"Yes, I Do\" button alongside a playful \"Maybe...?\" button that dodges their tap.",
    badge: "Most Viral",
    gradient: "from-rose-500 via-pink-500 to-red-500",
    accentColor: "#e11d48",
    demoSlug: "demo-proposal",
    previewImage: "/images/editorial/envelope-note.png",
    features: [
      "Runaway NO button on hover & touch",
      "Confetti explosion on YES",
      "Romantic photo memory strip",
    ],
  },
  {
    id: "birthday",
    name: "Birthday Surprise",
    tagline: "Blow out candles & light 5 wish lanterns",
    description:
      "A candlelit birthday celebration where your partner taps to blow out the cake candles for confetti, lights 5 personal wish lanterns, and unlocks your birthday keepsake card.",
    badge: "Bestseller",
    gradient: "from-purple-500 via-pink-500 to-rose-500",
    accentColor: "#9333ea",
    demoSlug: "demo-birthday",
    previewImage: "/images/editorial/birthday-cake-editorial.jpg",
    features: [
      "Interactive tap-to-blow cake candles",
      "Birthday wish celebration reveal",
      "Polaroid memory wall",
    ],
  },
  {
    id: "timeline",
    name: "Love Story Timeline",
    tagline: "Chapter-by-chapter story of us",
    description:
      "Walk your partner through your key milestones — from First Meet to Forever Together — with an interactive Play Story mode, photo slideshow, and downloadable story card.",
    badge: "Romantic",
    gradient: "from-pink-500 via-rose-500 to-purple-600",
    accentColor: "#db2777",
    demoSlug: "demo-timeline",
    previewImage: "/images/editorial/birthday-keepsake-card.jpg",
    features: [
      "Scroll-animated vertical timeline",
      "Milestone dates & chapter cards",
      "Couple anniversary countdown",
    ],
  },
  {
    id: "reasons",
    name: "Reasons I Love You",
    tagline: "Interactive deck of handwritten notes",
    description:
      "A curated jar of love notes your partner can flip through one by one or view together on a keepsake wall, paired with your couple photos and personal message.",
    badge: "Sweet & Cute",
    gradient: "from-red-500 via-rose-500 to-pink-500",
    accentColor: "#f43f5e",
    demoSlug: "demo-reasons",
    previewImage: "/images/editorial/reasons-love-jar.jpg",
    features: [
      "Interactive tap-to-reveal love cards",
      "Progress heart meter",
      "Photo memories gallery",
    ],
  },
  {
    id: "gallery",
    name: "Photo Gallery",
    tagline: "3D flip-page album & Polaroid museum",
    description:
      "Showcase up to 20 photos in a page-turning cotton-paper album, fairy-light Polaroid strip, or auto-playing slideshow — plus export the full album collage as a PNG card.",
    badge: "Classic",
    gradient: "from-fuchsia-500 via-purple-500 to-rose-500",
    accentColor: "#c026d3",
    demoSlug: "demo-gallery",
    previewImage: "/images/editorial/keepsake-spread.png",
    features: [
      "Polaroid masonry layout",
      "Fullscreen photo lightbox",
      "Up to 20 high-res photos",
    ],
  },
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "basic",
    name: "LoveLink Base",
    price: 49,
    originalPrice: 49,
    tagline: "1 custom website • 1-year hosting included",
    isPremium: false,
    maxPhotos: 20,
    features: [
      "Choose 1 of 5 Interactive Templates",
      "Up to 5 Photos Included (+₹10 per 5 extra)",
      "60s Personal Voice Note Included",
      "3 Downloadable QR Card PNGs",
      "1-Year Hosting & Instant /s/ Link",
    ],
  },
  {
    id: "premium",
    name: "Plus 1 Add-on",
    price: 59,
    originalPrice: 59,
    tagline: "Base ₹49 + Custom URL OR Password Lock (+₹10)",
    popular: true,
    isPremium: true,
    maxPhotos: 20,
    features: [
      "Everything in ₹49 Base",
      "Custom Link (/s/your-name) (+₹10)",
      "OR Secret Password Lock (+₹10)",
      "Up to 5 Photos Included (+₹10 per 5 extra)",
      "1-Year Hosting & Printable QR Cards",
    ],
  },
  {
    id: "royal",
    name: "Complete Bundle",
    price: 69,
    originalPrice: 69,
    tagline: "Base ₹49 + Custom URL (+₹10) + Password (+₹10)",
    isPremium: true,
    maxPhotos: 20,
    features: [
      "Everything in ₹49 Base",
      "Custom Link (/s/your-name) (+₹10)",
      "Secret Password Lock (+₹10)",
      "60s Voice Note & Printable QR Cards",
      "1-Year Hosting & /manage Control",
    ],
  },
];

export const DEMO_PHOTOS = [
  "/images/template-timeline.jpg",
  "/images/template-reasons.jpg",
  "/images/template-gallery.jpg",
  "https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=900&q=80",
];

export const DEMO_WEBSITES: Record<string, WebsiteData> = {
  "demo-proposal": {
    slug: "demo-proposal",
    template: "proposal",
    names: { sender: "Aarav", partner: "Priya" },
    message:
      "From our first coffee in Bandra to every late-night call since, you have been my favourite person in the whole world. Every ordinary day feels magical with you. So I made this little corner of the internet just to ask you one question...",
    specialDate: "2023-02-14",
    photos: DEMO_PHOTOS.slice(0, 4),
    music: "moonlight-serenade",
    password: null,
    createdAt: "2026-01-14T10:00:00.000Z",
    views: 1248,
    isPremium: true,
    plan: "premium",
    amount: 199,
    paymentId: "pay_demo_proposal",
    orderId: "order_demo_proposal",
    paymentStatus: "paid",
  },
  "demo-birthday": {
    slug: "demo-birthday",
    template: "birthday",
    names: { sender: "Rohan", partner: "Ananya" },
    message:
      "Happy Birthday to the girl who lights up every room she walks into! May this year bring you endless laughter, midnight ice-cream runs, and every dream your heart wishes for. Blow out the candles and make a wish!",
    specialDate: "2026-08-19",
    photos: DEMO_PHOTOS.slice(1, 5),
    music: "birthday-sparkle",
    password: null,
    createdAt: "2026-01-15T10:00:00.000Z",
    views: 932,
    isPremium: true,
    plan: "premium",
    amount: 199,
    paymentId: "pay_demo_birthday",
    orderId: "order_demo_birthday",
    paymentStatus: "paid",
  },
  "demo-timeline": {
    slug: "demo-timeline",
    template: "timeline",
    names: { sender: "Kabir", partner: "Meera" },
    message:
      "Looking back at every mile, every laugh, and every little moment that brought us here. Our story is still my all-time favourite, and the best chapters are yet to come.",
    specialDate: "2022-11-20",
    photos: DEMO_PHOTOS,
    music: "forever-yours",
    password: null,
    createdAt: "2026-01-16T10:00:00.000Z",
    views: 784,
    isPremium: true,
    plan: "royal",
    amount: 399,
    paymentId: "pay_demo_timeline",
    orderId: "order_demo_timeline",
    paymentStatus: "paid",
  },
  "demo-reasons": {
    slug: "demo-reasons",
    template: "reasons",
    names: { sender: "Vivaan", partner: "Ishita" },
    message:
      "Sometimes words aren't enough in a quick text, so I gathered a few of the million reasons why I fall for you a little more every single day.",
    specialDate: "2024-06-05",
    photos: DEMO_PHOTOS.slice(0, 5),
    music: "starlight-waltz",
    password: null,
    createdAt: "2026-01-17T10:00:00.000Z",
    views: 641,
    isPremium: true,
    plan: "premium",
    amount: 199,
    paymentId: "pay_demo_reasons",
    orderId: "order_demo_reasons",
    paymentStatus: "paid",
  },
  "demo-gallery": {
    slug: "demo-gallery",
    template: "gallery",
    names: { sender: "Dev", partner: "Naina" },
    message:
      "Every picture here holds a memory I never want to forget. Thank you for making life look and feel this beautiful.",
    specialDate: "2025-01-01",
    photos: DEMO_PHOTOS,
    music: "rainy-evening-chai",
    password: null,
    createdAt: "2026-01-18T10:00:00.000Z",
    views: 519,
    isPremium: true,
    plan: "premium",
    amount: 199,
    paymentId: "pay_demo_gallery",
    orderId: "order_demo_gallery",
    paymentStatus: "paid",
  },
};

export const TESTIMONIALS = [
  {
    name: "Yash",
    city: "Mumbai",
    text: "I made the Proposal page for my girlfriend in 3 minutes. She literally cried happy tears when the Maybe button started running away!",
    template: "Will You Marry Me?",
  },
  {
    name: "Sakshi",
    city: "Bengaluru",
    text: "Sent the Birthday Surprise link on WhatsApp at 12 AM. Lighting the 5 wish lanterns + our photos felt so personal and premium.",
    template: "Birthday Surprise",
  },
  {
    name: "Prathamesh",
    city: "Delhi",
    text: "Best ₹59 I have ever spent. The WhatsApp preview showed our photo and her name, and the ₹10 password lock made it feel like a secret gift.",
    template: "Love Story Timeline",
  },
];

export const FAQS = [
  {
    q: "What exactly do I get for ₹49?",
    a: "You get one private, interactive gift website hosted for 1 full year using your choice of any 1 of our 5 templates, up to 5 photos (with optional +₹10 packs for up to 20 photos), a 60-second recorded voice note, an instant shareable link, and 3 downloadable PNG QR keepsake cards.",
  },
  {
    q: "Do you print or deliver the QR card to my address?",
    a: "No — LoveLink is 100% digital with instant delivery. Right after payment, you can download high-resolution PNG QR cards and photo spreads to share on WhatsApp or print locally and tuck into flowers or a gift box.",
  },
  {
    q: "Is sharing the link private, or should I add the ₹10 Password Lock?",
    a: "Your page is unlisted and excluded from Google search, so only people with the link can open it. However, anyone who receives or forwards the link can view it — add the ₹10 Secret Password Lock if you want a passkey required before your partner can open the site.",
  },
  {
    q: "Can I edit my website or switch between all 5 templates after paying?",
    a: "Each ₹49–₹69 purchase creates one website with one chosen template. You can edit your text, photos, and voice note (or permanently delete your page and media) anytime via your private edit link or /manage.",
  },
  {
    q: "What happens after 1 year of hosting?",
    a: "We send a reminder to your registered email before your 365-day hosting period ends. You can keep the site live by renewing for ₹29/year, or if not renewed, the link and all uploaded photos and voice notes are permanently deleted.",
  },
];
