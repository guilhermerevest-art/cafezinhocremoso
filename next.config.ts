import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // As fotos chegam em até 1400 px; aqui saem no tamanho da tela e em formato leve.
  images: { localPatterns: [{ pathname: "/imagem/**", search: "" }, { pathname: "/ilustrativas/**", search: "" }] },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
      // O link do pedido é secreto: não pode vazar para outros sites nem ir para buscadores.
      {
        source: "/pedido/:path*",
        headers: [
          { key: "Referrer-Policy", value: "no-referrer" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      { source: "/admin/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }, { key: "Referrer-Policy", value: "no-referrer" }] },
    ];
  },
};

export default config;
