import type { Metadata, Viewport } from "next";
import "@fontsource/caprasimo/latin-400.css";
import "@fontsource-variable/figtree/wght.css";
import "./globals.css";
import { urlSite } from "@/lib/loja";

const descricao = "Peças artesanais e cafezinho cremoso, com pedido fácil, pagamento por Pix e acompanhamento de cada etapa.";
export const metadata: Metadata = {
  metadataBase: new URL(urlSite()),
  title: { default: "Cafezinho Cremoso", template: "%s | Cafezinho Cremoso" },
  description: descricao,
  openGraph: { siteName: "Cafezinho Cremoso", locale: "pt_BR", type: "website", description: descricao },
};
export const viewport: Viewport = { themeColor: "#f6e6d0" };

export default function Raiz({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
