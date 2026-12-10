import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Salgados Trigo",
    short_name: "Salgados",
    description: "Pedidos e saldo do vendedor",
    start_url: "/",
    scope: "/",
    display: "standalone",
    lang: "pt-BR",
    background_color: "#FBF5EC",
    theme_color: "#E8590C",
    icons: [
      { src: "/salgadostrigo-logo/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { src: "/salgadostrigo-logo/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}