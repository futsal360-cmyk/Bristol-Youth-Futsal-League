import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Futsal 360 Seniors",
    short_name: "Futsal 360",
    description: "Futsal 360 senior player pages and the awards cabinet.",
    id: "/seniors",
    start_url: "/seniors",
    scope: "/",
    display: "standalone",
    background_color: "#0c1118",
    theme_color: "#ffffff",
    lang: "en",
    icons: [
      { src: "/icons/futsal-360-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/futsal-360-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
    shortcuts: [
      { name: "Awards cabinet", url: "/seniors/leaderboard" },
      { name: "Player statistics", url: "/seniors" },
    ],
  };
}
