import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "QR Letter",
    short_name: "QR Letter",
    description: "Write a letter that lives inside a QR code.",
    start_url: "/write",
    display: "standalone",
    background_color: "#f6f3ec",
    theme_color: "#b4472f",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
