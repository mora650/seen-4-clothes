import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SEEN 4 Clothes Official Website (@seenfor.eg)",
    short_name: "SEEN 4",
    description:
      "Official SEEN 4 Clothes (SEEN-4 / @seenfor.eg) menswear & streetwear store in Egypt.",
    start_url: "/",
    display: "standalone",
    background_color: "#050507",
    theme_color: "#050507",
    icons: [
      {
        src: "/icon.png",
        sizes: "64x64",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
