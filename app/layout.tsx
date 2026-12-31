import type { Metadata, Viewport } from "next";
import "@fontsource/caprasimo/latin-400.css";
import "@fontsource-variable/figtree/wght.css";
import "./globals.css";
import { urlSite } from "@/lib/loja";

const descricao = "Cafezinho cremoso em vários sabores, linha fit e quitandas congeladas. Peça pelo site, pague com Pix e acompanhe cada etapa.";
export const metadata: Metadata = {
  metadataBase: new URL(urlSite()),
  title: { default: "Cafezinho Cremoso", template: "%s | Cafezinho Cremoso" },
  description: descricao,
  openGraph: { siteName: "Cafezinho Cremoso", locale: "pt_BR", type: "website", images: [{ url: "/compartilhar.png", width: 1200, height: 630, alt: "Cafezinho Cremoso" }], description: descricao },
};
export const viewport: Viewport = { themeColor: "#f7b9c0" };

export default function Raiz({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
