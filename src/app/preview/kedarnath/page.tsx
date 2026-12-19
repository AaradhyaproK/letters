import type { Metadata } from "next";
import { RoyalGatewayStudioFrame } from "@/components/preview/RoyalGatewayStudioFrame";

export const metadata: Metadata = {
  title: "Kedarnath Wedding Studio Preview",
  robots: { index: false, follow: false },
};

export default function KedarnathPreviewPage() {
  return <RoyalGatewayStudioFrame demoSlug="demo-kedarnath" />;
}
