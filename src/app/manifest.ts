import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LoveLink — Say It Better Than Words Alone",
    short_name: "LoveLink",
    description:
      "Turn your heartfelt letter, favourite couple photos, and personal voice note into a private interactive keepsake for someone you love.",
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
