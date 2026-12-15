export interface GameSeoConfig {
  slug: string;
  canonicalPath: string;
  productName: string;
  description: string;
  howItWorksHeading: string;
  howItWorksBody: string[];
  faqs: { q: string; a: string }[];
  relatedLinks: { label: string; href: string }[];
}

export const GAME_SEO_CONFIGS: Record<
  "quiz" | "scratch" | "wheel" | "likely" | "wrapped",
  GameSeoConfig
> = {
  quiz: {
    slug: "quiz",
    canonicalPath: "/quiz",
    productName: "How Well Do You Know Me? Couple Quiz",
    description:
      "Create a personalised How Well Do You Know Me couple quiz online with up to 20 readymade or custom questions and a 9:16 Soulmate Score Card for ₹9.",
    howItWorksHeading:
      "How the 'How Well Do You Know Me?' Couple Quiz Works",
    howItWorksBody: [
      "Unlike generic online quizzes, LoveLink lets you build a private couple quiz using up to 20 readymade or custom questions about your own relationship — from who said 'I love you' first to your go-to midnight craving.",
      "After entering your names and a short 'How You Know Each Other' note, preview your quiz live and publish it for ₹9 one-time. When your partner plays, they get instant playful reactions and unlock a downloadable 9:16 Soulmate Score Card ready for Instagram Stories and WhatsApp Status.",
      "Your user-created /s/ quiz link is private (noindex, nofollow) by default, and you can optionally add a custom link (+₹10) or Secret Password Lock (+₹10).",
    ],
    faqs: [
      {
        q: "How many questions can I add to the Couple Quiz?",
        a: "You can pick from 20 readymade cute relationship questions or write your own custom questions — up to 20 questions maximum.",
      },
      {
        q: "What does my partner get at the end of the quiz?",
        a: "They see their Soulmate Score percentage, your 'How You Know Each Other' story, and a 1-click Download 9:16 Story Card button.",
      },
      {
        q: "Is the ₹9 Couple Quiz a one-time payment?",
        a: "Yes, it is a one-time ₹9 payment with zero recurring subscription.",
      },
    ],
    relatedLinks: [
      { label: "Play Live Quiz Demo", href: "/s/demo-quiz" },
      { label: "Golden Scratch Coupons (₹9)", href: "/games/scratch-coupons" },
      { label: "Who's More Likely To? (₹9)", href: "/games/whos-more-likely" },
      { label: "All Couple Games", href: "/games" },
    ],
  },
  scratch: {
    slug: "scratch",
    canonicalPath: "/games/scratch-coupons",
    productName: "Golden Scratch-to-Reveal Love Coupons",
    description:
      "Create interactive scratch-to-reveal golden love coupons online for your partner with finger-scratch foil and 1-tap WhatsApp redeem for ₹9.",
    howItWorksHeading:
      "Why Couples Love Digital Scratch Card Love Coupons",
    howItWorksBody: [
      "Golden Scratch Love Coupons turn sweet relationship promises into a tactile surprise right on your partner's phone. Hide up to 6 personalised rewards — like a midnight ice cream drive, no-phone dinner, or movie night pick — under shimmering champagne-gold foil.",
      "When your partner opens the private link, they rub the gold foil off with their finger to reveal each coupon with confetti, then tap 'Redeem on WhatsApp' to send their claimed reward straight to your chat.",
      "Everything costs ₹9 one-time, delivers instantly after checkout, and stays excluded from Google search (noindex, nofollow).",
    ],
    faqs: [
      {
        q: "How does finger-scratching work on mobile?",
        a: "Your partner rubs the champagne-gold foil directly on their phone screen using their finger (or taps 'Tap to Reveal') to uncover the hidden promise underneath.",
      },
      {
        q: "Can my partner redeem a love coupon directly on WhatsApp?",
        a: "Yes. Every revealed coupon has a 1-tap 'Redeem on WhatsApp' button pre-filled with the reward they just scratched.",
      },
      {
        q: "How many scratch coupons can I include for ₹9?",
        a: "You can customise between 2 and 6 Golden Scratch Love Coupons in one ₹9 link.",
      },
    ],
    relatedLinks: [
      { label: "Try Scratch Demo", href: "/s/demo-scratch" },
      { label: "Spin the Date Wheel (₹9)", href: "/games/spin-wheel" },
      { label: "Couple Quiz (₹9)", href: "/quiz" },
      { label: "All Couple Games", href: "/games" },
    ],
  },
  wheel: {
    slug: "wheel",
    canonicalPath: "/games/spin-wheel",
    productName: "Spin the Date Wheel for Couples",
    description:
      "Build a custom burgundy-and-gold Spin the Date Wheel online for couples with 6-8 romantic dates, 9:16 Date Ticket PNG, and WhatsApp claim for ₹9.",
    howItWorksHeading:
      "Make Date Nights Effortless With Spin the Date Wheel",
    howItWorksBody: [
      "Spending 30 minutes debating what to do or eat on date night? Customise up to 8 date ideas or cute romantic dares on a luxury burgundy-and-gold spinning wheel — from 'Long Drive + Chai' to 'Cook Dinner Together'.",
      "Spin the wheel together on your phone or over a long-distance video call. Wherever the golden pointer lands, your partner unlocks an official Date Pass with a downloadable 9:16 Date Ticket PNG and a 1-tap WhatsApp claim button.",
      "Create your custom wheel in under 2 minutes for just ₹9 one-time.",
    ],
    faqs: [
      {
        q: "How many slices can I add to the Date Wheel?",
        a: "You can add between 3 and 8 custom date ideas or romantic dares.",
      },
      {
        q: "Can we download the winning date as an Instagram Story card?",
        a: "Yes! As soon as the wheel stops, you can download a 9:16 Gold Date Pass Ticket PNG or claim it directly on WhatsApp.",
      },
      {
        q: "Can I preview the wheel before paying ₹9?",
        a: "Yes, click 'Preview Game' right on this page or try the live demo before checkout.",
      },
    ],
    relatedLinks: [
      { label: "Try Date Wheel Demo", href: "/s/demo-wheel" },
      { label: "Golden Scratch Coupons (₹9)", href: "/games/scratch-coupons" },
      { label: "Our Couple Wrapped (₹9)", href: "/games/couple-wrapped" },
      { label: "All Couple Games", href: "/games" },
    ],
  },
  likely: {
    slug: "likely",
    canonicalPath: "/games/whos-more-likely",
    productName: "Who's More Likely To? Couple Game",
    description:
      "Create a personalised Who's More Likely To couple game online with up to 12 relationship prompts, match score, and 9:16 Vibe Card for ₹9.",
    howItWorksHeading:
      "Play the Viral 'Who's More Likely To?' Couple Challenge Online",
    howItWorksBody: [
      "'Who's More Likely To?' is one of the most popular couple Reel formats — and LoveLink turns it into a personalised interactive link you can send on WhatsApp for ₹9.",
      "Pick up to 12 funny and relatable prompts (like who says sorry first, who gets hangry, or who takes longer to get ready) and pre-select your answer. When your partner taps their guess, they see whether you matched and unlock a downloadable 9:16 Couple Vibe Score Card.",
    ],
    faqs: [
      {
        q: "How many prompts can I include in Who's More Likely To?",
        a: "You can customise between 2 and 12 prompts with your own names and picks.",
      },
      {
        q: "Can we share our match percentage on Instagram Stories?",
        a: "Yes, the final screen includes a 9:16 Story Card PNG download and a 1-tap WhatsApp score share.",
      },
      {
        q: "Are our custom prompts private?",
        a: "Yes. Every user-created /s/ link is noindex, nofollow by default, with an optional +₹10 password lock.",
      },
    ],
    relatedLinks: [
      { label: "Play Live Demo", href: "/s/demo-likely" },
      { label: "Couple Quiz (₹9)", href: "/quiz" },
      { label: "Our Couple Wrapped (₹9)", href: "/games/couple-wrapped" },
      { label: "All Couple Games", href: "/games" },
    ],
  },
  wrapped: {
    slug: "wrapped",
    canonicalPath: "/games/couple-wrapped",
    productName: "Our Couple Wrapped Relationship Story",
    description:
      "Create an interactive Couple Wrapped story online with auto-calculated Days Together, custom photos, extra story pages, and a 9:16 Summary Card for ₹9.",
    howItWorksHeading:
      "Turn Your Relationship Into a Shareable 'Couple Wrapped' Story",
    howItWorksBody: [
      "Inspired by Spotify Wrapped, Our Couple Wrapped turns your relationship start date, signature vibe, inside jokes, favourite song, and top 3 memories into an Instagram-Story style tap-through experience for just ₹9.",
      "You can upload your own personalised couple photo for Slide 1 and the Summary Card, and even click '+ Add Page' to include up to 6 extra story chapters with your own headings, notes, and photos. At the end, download a 9:16 Couple Wrapped PNG card ready to share.",
    ],
    faqs: [
      {
        q: "Can I upload our own couple photos to Couple Wrapped?",
        a: "Yes! You can upload a personalised couple cover photo for Slide 1 & the Summary Card, plus optional photos on any extra pages you add.",
      },
      {
        q: "Can I add more than 4 slides to Couple Wrapped?",
        a: "Yes. Alongside the 4 core slides, you can add up to 6 extra custom story pages right inside the builder.",
      },
      {
        q: "How are 'Days Together' calculated?",
        a: "Just pick your relationship start date (first meet or anniversary) and LoveLink automatically calculates the exact number of days together.",
      },
    ],
    relatedLinks: [
      { label: "Play Wrapped Demo", href: "/s/demo-wrapped" },
      { label: "Couple Quiz (₹9)", href: "/quiz" },
      { label: "Golden Scratch Coupons (₹9)", href: "/games/scratch-coupons" },
      { label: "All Couple Games", href: "/games" },
    ],
  },
};
