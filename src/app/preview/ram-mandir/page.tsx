import type { Metadata } from "next";
import { RoyalGatewayStudioFrame } from "@/components/preview/RoyalGatewayStudioFrame";

export const metadata: Metadata = {
  title: "Ram Mandir Wedding Studio Preview",
  robots: { index: false, follow: false },
};

export default function RamMandirPreviewPage() {
  return <RoyalGatewayStudioFrame demoSlug="demo-ram-mandir" />;
}
