import { metadados } from "@/lib/seo";
export const metadata = metadados({ titulo: "Carrinho", descricao: "Os itens escolhidos na loja.", caminho: "/carrinho", indexar: false });
export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
