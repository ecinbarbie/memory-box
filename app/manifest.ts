import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "กล่องนี้มีอะไร",
    short_name: "กล่องนี้มีอะไร",
    description: "สแกน QR ที่กล่อง แล้วดูรูปของที่อยู่ข้างใน",
    start_url: "/",
    display: "standalone",
    background_color: "#F3EFE7",
    theme_color: "#F3EFE7",
    lang: "th",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
