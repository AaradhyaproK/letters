import {
  LikelyPromptItem,
  ScratchCouponItem,
  WheelOptionItem,
  WrappedData,
} from "@/types/website";

export const READYMADE_SCRATCH_COUPONS: ScratchCouponItem[] = [
  {
    id: "sc1",
    emoji: "🍦",
    title: "Midnight Ice Cream & Long Drive",
    subtitle: "Redeemable anytime you crave something sweet at night",
  },
  {
    id: "sc2",
    emoji: "🎬",
    title: "Movie Night — Your Pick!",
    subtitle: "Zero complaints, full snacks, and cuddles included",
  },
  {
    id: "sc3",
    emoji: "💆",
    title: "20-Min Head & Shoulder Massage",
    subtitle: "Whenever you've had a long, tiring day",
  },
  {
    id: "sc4",
    emoji: "📵",
    title: "No-Phone Dinner Date",
    subtitle: "100% attention, good food, and endless talking",
  },
  {
    id: "sc5",
    emoji: "☕",
    title: "Surprise Chai & Breakfast in Bed",
    subtitle: "Valid on any lazy Sunday morning",
  },
  {
    id: "sc6",
    emoji: "🤗",
    title: "Instant Argument-Ender Tight Hug",
    subtitle: "Flash this pass anytime to skip a silly fight",
  },
];

export const READYMADE_WHEEL_OPTIONS: WheelOptionItem[] = [
  {
    id: "wo1",
    label: "Long Drive + Chai",
    note: "Windows down, favourite playlist on, and hot chai!",
  },
  {
    id: "wo2",
    label: "20-Sec Tight Hug",
    note: "Drop everything and give a warm 20-second hug right now.",
  },
  {
    id: "wo3",
    label: "Cook Dinner Together",
    note: "Pick one recipe and make a delicious mess together.",
  },
  {
    id: "wo4",
    label: "3 Things I Adore",
    note: "Tell your partner 3 things you noticed & loved this week.",
  },
  {
    id: "wo5",
    label: "Dessert Date Tonight",
    note: "Brownie, ice cream, or waffles — winner's choice!",
  },
  {
    id: "wo6",
    label: "Recreate First Date",
    note: "Plan a mini throwback to where it all started.",
  },
];

export const READYMADE_LIKELY_PROMPTS: LikelyPromptItem[] = [
  {
    id: "lp1",
    prompt: "Who says 'Sorry' first after a silly fight?",
    senderPick: "sender",
    note: "Peace always wins!",
  },
  {
    id: "lp2",
    prompt: "Who gets jealous faster (even if they act cool)?",
    senderPick: "partner",
    note: "Zero poker face when it comes to us!",
  },
  {
    id: "lp3",
    prompt: "Who falls asleep first on late-night calls?",
    senderPick: "partner",
    note: "Mid-sentence snoring is cute though.",
  },
  {
    id: "lp4",
    prompt: "Who takes way longer to get ready?",
    senderPick: "partner",
    note: "'5 minutes' actually means 40 minutes!",
  },
  {
    id: "lp5",
    prompt: "Who sends 50 Instagram reels a day?",
    senderPick: "sender",
    note: "Our DMs are 90% memes.",
  },
  {
    id: "lp6",
    prompt: "Who is more dramatic when hungry ('hangry')?",
    senderPick: "partner",
    note: "Emergency momos or ice cream needed!",
  },
  {
    id: "lp7",
    prompt: "Who asks 'Reached safely?' every single time?",
    senderPick: "sender",
    note: "Always checking on you.",
  },
  {
    id: "lp8",
    prompt: "Who steals the hoodie or blanket more?",
    senderPick: "partner",
    note: "My wardrobe is basically yours now.",
  },
];

export const DEFAULT_WRAPPED_DATA: WrappedData = {
  startDate: "2024-02-14",
  vibeTitle: "24/7 Best Friends & Midnight Foodies",
  insideJoke: "Saying '5 mins' and showing up 45 mins later with cutting chai",
  topMemories: [
    "Our very first nervous cafe date that turned into 4 hours of talking",
    "Getting caught in the rain and laughing the whole walk home",
    "Late-night drive with our favourite songs on full volume",
  ],
  ourSong: "Tum Se Hi / Our Late-Night Playlist",
};
