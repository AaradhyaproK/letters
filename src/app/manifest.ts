import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LoveLink Invitations & Gifts",
    short_name: "LoveLink",
    description:
      "Create wedding invitations, birthday wishes and proposals to share on WhatsApp.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF6F0",
    theme_color: "#4E1818",
    icons: [
      {
        src: "/images/logo.png",
        sizes: "256x256",
        type: "image/png",
      },
    ],
  };
}
