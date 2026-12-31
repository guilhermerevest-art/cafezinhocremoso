import { metadados } from "@/lib/seo";
export const metadata = metadados({ titulo: "Finalizar pedido", descricao: "Dados de entrega e pagamento com Pix.", caminho: "/finalizar", indexar: false });
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
