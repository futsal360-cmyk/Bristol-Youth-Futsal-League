import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Futsal 360 Seniors",
    short_name: "Futsal 360",
    description: "Player card, awards, and coaches report for Futsal 360 senior players.",
    id: "/seniors",
    start_url: "/seniors/app",
    scope: "/",
    display: "standalone",
    background_color: "#0c1118",
    theme_color: "#0c1118",
    lang: "en",
    icons: [
      { src: "/icons/futsal-360-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/futsal-360-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
    shortcuts: [
      { name: "Player card", url: "/seniors/app" },
      { name: "Awards", url: "/seniors/app" },
      { name: "Coaches report", url: "/seniors/app" },
    ],
  };
}
