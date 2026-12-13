import { PricingPlan, TemplateMeta, WebsiteData } from "@/types/website";

export const TEMPLATES: TemplateMeta[] = [
  {
    id: "proposal",
    name: "Will You Marry Me?",
    tagline: "Playful & unforgettable proposal",
    description:
      "Starts with a wax-seal envelope, blooms into your love letter & photos, and ends with a giant YES / NO question where the NO button playfully runs away.",
    badge: "Most Viral",
    gradient: "from-rose-500 via-pink-500 to-red-500",
    accentColor: "#e11d48",
    demoSlug: "demo-proposal",
    previewImage: "/images/romantic-heartlit-rose-proposal.png",
    features: [
      "Runaway NO button on hover & touch",
      "Confetti explosion on YES",
      "Romantic photo memory strip",
    ],
  },
  {
    id: "birthday",
    name: "Birthday Surprise",
    tagline: "Make a wish & blow the candles",
    description:
      "An interactive glowing birthday cake where your partner taps to blow out each candle, triggering confetti, a heartfelt birthday letter, and photo memories.",
    badge: "Bestseller",
    gradient: "from-purple-500 via-pink-500 to-rose-500",
    accentColor: "#9333ea",
    demoSlug: "demo-birthday",
    previewImage: "/images/romantic-lakeside-birthday.png",
    features: [
      "Interactive tap-to-blow cake candles",
      "Birthday wish celebration reveal",
      "Polaroid memory wall",
    ],
  },
  {
    id: "timeline",
    name: "Love Story Timeline",
    tagline: "Every chapter of us",
    description:
      "A vertical animated timeline of your journey together — from the day you met to your favourite trips and milestones, paired with your uploaded photos.",
    badge: "Romantic",
    gradient: "from-pink-500 via-rose-500 to-purple-600",
    accentColor: "#db2777",
    demoSlug: "demo-timeline",
    previewImage: "/images/template-timeline.jpg",
    features: [
      "Scroll-animated vertical timeline",
      "Milestone dates & chapter cards",
      "Couple anniversary countdown",
    ],
  },
  {
    id: "reasons",
    name: "Reasons I Love You",
    tagline: "Swipeable deck of love notes",
    description:
      "Interactive heart-stamped cards your partner can tap or swipe through, revealing sweet reasons why you adore them alongside your favourite photos.",
    badge: "Sweet & Cute",
    gradient: "from-red-500 via-rose-500 to-pink-500",
    accentColor: "#f43f5e",
    demoSlug: "demo-reasons",
    previewImage: "/images/template-reasons.jpg",
    features: [
      "Interactive tap-to-reveal love cards",
      "Progress heart meter",
      "Photo memories gallery",
    ],
  },
  {
    id: "gallery",
    name: "Photo Gallery",
    tagline: "Polaroid museum of our memories",
    description:
      "A dreamy Polaroid-style photo museum with smooth hover tilts, tap-to-zoom lightbox, personal notes, and a dedicated love letter.",
    badge: "Classic",
    gradient: "from-fuchsia-500 via-purple-500 to-rose-500",
    accentColor: "#c026d3",
    demoSlug: "demo-gallery",
    previewImage: "/images/template-gallery.jpg",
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
    originalPrice: 99,
    tagline: "Everything you need for a magical surprise",
    isPremium: false,
    maxPhotos: 20,
    features: [
      "All 5 Interactive Templates",
      "Up to 20 High-Res Photos",
      "WhatsApp Rich Photo Preview",
      "Envelope Intro & Floating Hearts",
      "Instant WhatsApp Shareable Link",
    ],
  },
  {
    id: "premium",
    name: "Plus 1 Add-on",
    price: 59,
    originalPrice: 119,
    tagline: "Base ₹49 + Custom Link OR Password Lock (+₹10)",
    popular: true,
    isPremium: true,
    maxPhotos: 20,
    features: [
      "Everything in ₹49 Base",
      "Custom Link (/s/your-name) (+₹10)",
      "OR Secret Password Lock (+₹10)",
      "Up to 20 High-Res Photos",
      "WhatsApp Rich Photo Preview",
    ],
  },
  {
    id: "royal",
    name: "Complete Bundle",
    price: 69,
    originalPrice: 149,
    tagline: "Base ₹49 + Custom Link (+₹10) + Password (+₹10)",
    isPremium: true,
    maxPhotos: 20,
    features: [
      "Everything in ₹49 Base",
      "Custom Link (/s/your-name) (+₹10)",
      "Secret Password Lock (+₹10)",
      "1-Year Hosting Included",
      "Priority WhatsApp Support",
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
    q: "How long does it take to create my website?",
    a: "Under 2 minutes! Pick a template, type your names and message, upload your favourite photos, and pay via UPI/Card/Netbanking. Your unique link is generated instantly.",
  },
  {
    q: "How will my partner open the website?",
    a: "You get a short, clean link like lovelink.in/s/priya-8x2k with a one-tap 'Share on WhatsApp' button. When they open it, they see a romantic wax-seal envelope to tap and unwrap.",
  },
  {
    q: "Are my photos and message private?",
    a: "Yes. Links are unlisted and impossible to guess, and you can also add a secret Password Lock for just ₹10.",
  },
  {
    q: "What payment methods are accepted?",
    a: "We use Razorpay, supporting all Indian UPI apps (GPay, PhonePe, Paytm), Debit/Credit Cards, and Netbanking.",
  },
  {
    q: "How long does the link stay live?",
    a: "Your love-story website stays live for 1 full year from the date of creation, and you can edit or permanently delete it anytime at /manage.",
  },
];
