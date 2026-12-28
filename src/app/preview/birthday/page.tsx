import type { Metadata } from "next";
import { RoyalGatewayStudioFrame } from "@/components/preview/RoyalGatewayStudioFrame";

export const metadata: Metadata = {
  title: "Northern Lights Birthday Studio Preview",
  robots: { index: false, follow: false },
};

export default function BirthdayPreviewPage() {
  return <RoyalGatewayStudioFrame demoSlug="demo-birthday" />;
}
