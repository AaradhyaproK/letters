import type { Metadata } from "next";
import { RoyalGatewayStudioFrame } from "@/components/preview/RoyalGatewayStudioFrame";

export const metadata: Metadata = {
  title: "Royal Gateway Studio Preview",
  robots: {
    index: false,
    follow: false,
  },
};

export default function RoyalGatewayPreviewPage() {
  return <RoyalGatewayStudioFrame />;
}
