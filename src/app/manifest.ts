import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LearnFun AI Lab",
    short_name: "AI Lab",
    description: "Learn AI by playing with it: daily interactive lessons for ages 8 to adult.",
    start_url: "/learn",
    display: "standalone",
    background_color: "#fff7e8",
    theme_color: "#fff7e8",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
