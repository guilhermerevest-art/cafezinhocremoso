import type { Metadata } from "next";
import Link from "next/link";
import { Foto } from "@/components/Arte";
import { exigirAdmin } from "@/lib/auth";
import { reais } from "@/lib/dinheiro";
import { listarProdutos } from "@/lib/loja";

export const metadata: Metadata = { title: "Produtos" };
export default async function Produtos({ searchParams }: PageProps<"/admin/produtos">) {
  await exigirAdmin();
  const [produtos, sp] = await Promise.all([listarProdutos({ inativos: true }), searchParams]);
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-4xl">Produtos</h1><Link href="/admin/produtos/novo" className="botao">Novo produto</Link></div>
      {sp.salvo && <p role="status" className="mt-4 font-semibold text-[#1c6b43]">Produto salvo.</p>}
      {produtos.length === 0 ? <p className="mt-8 text-lg">Nenhum produto ainda. Cadastre o primeiro com foto e preço.</p> : (
        <ul className="mt-6 divide-y divide-linha overflow-hidden rounded-3xl border border-linha bg-white">
          {produtos.map((p) => (
            <li key={p.id}><Link href={`/admin/produtos/${p.id}`} className="flex items-center gap-4 p-3 hover:bg-esmalte sm:p-4">
              <Foto id={p.imagens[0]} ilustracao={p.ilustracao} alt="" className="h-16 w-16 shrink-0 rounded-xl" />
              <span className="min-w-0 grow"><span className="block font-semibold">{p.nome}{p.tamanho && `, ${p.tamanho}`}</span><span className="text-sm text-cafe-claro">{p.estoque === null ? "Sem controle de estoque" : p.estoque === 0 ? "Esgotado" : `${p.estoque} em estoque`}{p.categoria && `, ${p.categoria}`}{!p.ativo && ", fora da loja"}{!p.imagens.length && (p.ilustracao ? ", imagem provisória" : ", sem foto")}</span></span>
              <span className="font-bold whitespace-nowrap">{reais(p.preco_centavos)}</span>
            </Link></li>
          ))}
        </ul>
      )}
    </>
  );
}
