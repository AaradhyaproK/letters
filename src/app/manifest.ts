import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LoveLink — Personalized Love Story & Gift Websites",
    short_name: "LoveLink",
    description:
      "Create personalized Valentine's Day, Birthday, Anniversary & Proposal surprise websites in 2 minutes.",
    start_url: "/",
    display: "standalone",
    background_color: "#fff9fb",
    theme_color: "#e11d48",
    icons: [
      {
        src: "/images/logo.png",
        sizes: "256x256",
        type: "image/png",
      },
    ],
  };
}
