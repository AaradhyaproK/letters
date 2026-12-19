"use client";

import { useEffect, useState } from "react";
import { DEMO_WEBSITES } from "@/lib/constants";
import type { WebsiteData } from "@/types/website";
import { SurpriseRenderer } from "@/components/surprise/SurpriseRenderer";
import type { GatewayEditSection } from "@/components/surprise/templates/RoyalGatewayTemplate";

export function RoyalGatewayStudioFrame({ demoSlug = "demo-gateway" }: { demoSlug?: string }) {
  const [website, setWebsite] = useState<WebsiteData>(
    () => DEMO_WEBSITES[demoSlug]
  );
  const [resetKey, setResetKey] = useState(0);
  const [startOpened, setStartOpened] = useState(true);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || typeof data !== "object") return;

      if (data.type === "STUDIO_UPDATE" && data.website) {
        setWebsite(data.website as WebsiteData);
      } else if (data.type === "STUDIO_RESTART") {
        window.scrollTo({ top: 0, behavior: "auto" });
        setStartOpened(false);
        setResetKey((prev) => prev + 1);
      }
    };

    window.addEventListener("message", handleMessage);
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        { type: "STUDIO_READY" },
        window.location.origin
      );
    }

    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, []);

  const handleEditSection = (section: GatewayEditSection) => {
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        { type: "STUDIO_EDIT_SECTION", section },
        window.location.origin
      );
    }
  };

  return (
    <SurpriseRenderer
      key={resetKey}
      slug="preview"
      previewMode
      initialWebsite={website}
      initialOpened={startOpened}
      onEditSection={handleEditSection}
    />
  );
}
