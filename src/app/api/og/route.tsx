import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { isWeddingTemplate } from "@/lib/pricing";

export const runtime = "edge";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const sender = (searchParams.get("sender") || "Someone Special").slice(0, 28);
  const partner = (searchParams.get("partner") || "You").slice(0, 28);
  const template = searchParams.get("template") || "proposal";

  const eyebrow =
    template === "ram-mandir"
      ? "RAM MANDIR WEDDING INVITATION"
      : template === "kedarnath"
      ? "KEDARNATH WEDDING INVITATION"
      : isWeddingTemplate(template)
      ? "ROYAL WEDDING INVITATION"
      : template === "quiz" ||
        template === "scratch" ||
        template === "wheel" ||
        template === "likely" ||
        template === "wrapped"
      ? "COUPLE GAME CHALLENGE"
      : "A PRIVATE KEEPSAKE FOR YOU";

  const subtitle =
    isWeddingTemplate(template)
      ? "Tap to view ceremony schedule, venue map & RSVP"
      : "Tap to open your personalised surprise on LoveLink";

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background:
            "radial-gradient(circle at 50% 35%, #7A162E 0%, #4A101D 58%, #2B0710 100%)",
          color: "#FAF6F0",
          fontFamily: "Georgia, serif",
          position: "relative",
          padding: "48px",
        }}
      >
        {/* Gold border frame */}
        <div
          style={{
            position: "absolute",
            top: "24px",
            left: "24px",
            right: "24px",
            bottom: "24px",
            border: "2px solid rgba(229, 190, 103, 0.55)",
            borderRadius: "28px",
            display: "flex",
          }}
        />

        <div
          style={{
            fontSize: "20px",
            fontWeight: 700,
            letterSpacing: "5px",
            color: "#F3DCA4",
            marginBottom: "22px",
            fontFamily: "sans-serif",
          }}
        >
          {eyebrow}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "76px",
            fontWeight: 700,
            textAlign: "center",
            lineHeight: 1.15,
            color: "#FAF6F0",
          }}
        >
          <span>{sender}</span>
          <span style={{ color: "#F2CA7E", margin: "0 24px" }}>♥</span>
          <span>{partner}</span>
        </div>

        <div
          style={{
            fontSize: "28px",
            color: "rgba(250, 246, 240, 0.85)",
            marginTop: "24px",
            fontFamily: "sans-serif",
          }}
        >
          {subtitle}
        </div>

        <div
          style={{
            marginTop: "42px",
            padding: "10px 28px",
            borderRadius: "999px",
            border: "1px solid rgba(229, 190, 103, 0.55)",
            backgroundColor: "rgba(255, 255, 255, 0.08)",
            fontSize: "20px",
            fontWeight: 700,
            color: "#F3DCA4",
            fontFamily: "sans-serif",
          }}
        >
          lovelink.in
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
