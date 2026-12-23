import type { MetadataRoute } from "next";
import { site } from "@/content/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: site.name,
    short_name: site.name,
    description: `${site.title} in ${site.location}`,
    start_url: "/",
    display: "browser",
    background_color: "#edf0f6",
    theme_color: "#edf0f6",
    icons: [{ src: "/icon.png", sizes: "256x256", type: "image/png" }],
  };
}
