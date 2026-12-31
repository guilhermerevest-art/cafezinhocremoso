import { metadados } from "@/lib/seo";
export const metadata = metadados({ titulo: "Acompanhar pedido", descricao: "Veja em que etapa está o seu pedido na Cafezinho Cremoso com o número do pedido e o WhatsApp usado na compra.", caminho: "/acompanhar" });
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
