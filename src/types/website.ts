export type TemplateId =
  | "proposal"
  | "birthday"
  | "timeline"
  | "reasons"
  | "gallery"
  | "wedding";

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
