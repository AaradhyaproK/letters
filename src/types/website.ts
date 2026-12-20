export type TemplateId =
  | "proposal"
  | "birthday"
  | "timeline"
  | "reasons"
  | "gallery"
  | "wedding"
  | "royal-gateway"
  | "kedarnath"
  | "ram-mandir"
  | "quiz"
  | "scratch"
  | "wheel"
  | "likely"
  | "wrapped";

export interface LikelyPromptItem {
  id: string;
  prompt: string;
  senderPick: "sender" | "partner";
  note?: string;
}

export interface WrappedData {
  startDate: string;
  vibeTitle: string;
  insideJoke: string;
  topMemories: string[];
  ourSong: string;
  coverImage?: string;
  extraSlides?: {
    id: string;
    title: string;
    subtitle: string;
    image?: string;
  }[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  reaction?: string;
}

export interface ScratchCouponItem {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
}

export interface WheelOptionItem {
  id: string;
  label: string;
  note?: string;
}

export type PlanId = "basic" | "premium" | "royal";

export interface WebsiteNames {
  sender: string;
  partner: string;
}

export interface WebsiteExtraData {
  proposalQuestion?: string;
  proposalNote?: string;
  voiceNoteUrl?: string;
  birthdayAge?: string;
  birthdayWishes?: { label: string; sub: string }[];
  milestones?: { title: string; subtitle: string }[];
  reasons?: string[];
  photoNotes?: string[];
  weddingVenue?: string;
  weddingCity?: string;
  weddingAddress?: string;
  weddingMapUrl?: string;
  weddingTime?: string;
  weddingBlessing?: string;
  weddingPortrait?: string;
  groomParents?: string;
  brideParents?: string;
  travelNote?: string;
  rsvpPhone?: string;
  quizQuestions?: QuizQuestion[];
  howWeMet?: string;
  scratchCoupons?: ScratchCouponItem[];
  wheelOptions?: WheelOptionItem[];
  likelyPrompts?: LikelyPromptItem[];
  wrappedData?: WrappedData;
  weddingEvents?: {
    title: string;
    date: string;
    time: string;
    venue: string;
    dressCode?: string;
  }[];
}

export interface WebsiteData {
  slug: string;
  template: TemplateId;
  names: WebsiteNames;
  message: string;
  specialDate: string;
  photos: string[];
  music: string;
  password: string | null;
  createdAt: string;
  views: number;
  isPremium: boolean;
  plan: PlanId;
  amount: number;
  paymentId: string;
  orderId: string;
  paymentStatus: "paid" | "pending" | "failed";
  ownerEmail?: string;
  couponCode?: string | null;
  discountAmount?: number;
  extraData?: WebsiteExtraData;
}

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  tagline: string;
  description: string;
  badge: string;
  gradient: string;
  accentColor: string;
  demoSlug: string;
  previewImage: string;
  features: string[];
}

export interface PricingPlan {
  id: PlanId;
  name: string;
  price: number;
  originalPrice: number;
  tagline: string;
  popular?: boolean;
  isPremium: boolean;
  maxPhotos: number;
  features: string[];
}
