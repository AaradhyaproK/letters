import type { Metadata } from "next";
import { RoyalGatewayStudioFrame } from "@/components/preview/RoyalGatewayStudioFrame";

export const metadata: Metadata = {
  title: "Love Story Timeline Studio Preview",
  robots: { index: false, follow: false },
};

export default function TimelinePreviewPage() {
  return <RoyalGatewayStudioFrame demoSlug="demo-timeline" />;
}
