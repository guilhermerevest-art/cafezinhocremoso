"use client";
import Link from "next/link";
import { Foto } from "@/components/Arte";
import { Quantidade, useCarrinho } from "@/components/Carrinho";
import { useResumo } from "@/components/useResumo";
import { reais } from "@/lib/dinheiro";

export default function Carrinho() {
  const { definir } = useCarrinho();
  const { resumo, falhou, linhas, problema, subtotal, vazio } = useResumo();
  return (
    <div className="mx-auto max-w-4xl px-4 pt-10">
      <title>Carrinho | Cafezinho Cremoso</title>
      <h1 className="text-4xl sm:text-5xl">Carrinho</h1>
      {vazio ? (
        <div className="mt-8 rounded-3xl bg-rosa-claro p-8"><p className="text-lg">Seu carrinho está vazio.</p><Link href="/#cardapio" className="botao mt-5">Ver cardápio</Link></div>
      ) : falhou ? <p role="alert" className="erro mt-8">Não foi possível carregar o carrinho. Recarregue a página para tentar de novo.</p>
        : !resumo ? <p className="mt-8" role="status">Carregando carrinho…</p> : (
        <div className="mt-8 grid gap-8 md:grid-cols-[1fr_18rem]">
          <ul className="divide-y divide-linha border-y border-linha">
            {linhas.map(({ id, qtd, p }) => (
              <li key={id} className="flex gap-4 py-5">
                {p ? (
                  <>
                    <Foto id={p.imagem} alt="" className="h-24 w-24 shrink-0 rounded-2xl" />
                    <div className="min-w-0 grow">
                      <Link href={`/produto/${p.slug}`} className="font-semibold hover:underline">{p.nome}</Link>
                      <p>{reais(p.preco)}</p>
                      {p.max === 0 ? <p className="mt-1 font-semibold text-alerta">Esgotou. Remova para continuar.</p>
                        : qtd > p.max && <p className="mt-1 font-semibold text-alerta">Só há {p.max} em estoque. Diminua a quantidade.</p>}
                      <div className="mt-2 flex flex-wrap items-center gap-3">
                        {p.max > 0 && <Quantidade valor={qtd} max={p.max} mudar={(n) => definir(id, Math.min(n, p.max))} nome={p.nome} />}
                        <button className="link min-h-11 px-2" onClick={() => definir(id, 0)}>Remover<span className="sr-only"> {p.nome}</span></button>
                      </div>
                    </div>
                    <p className="font-bold">{reais(p.preco * qtd)}</p>
                  </>
                ) : <p className="grow">Um produto saiu da loja. <button className="link min-h-11" onClick={() => definir(id, 0)}>Remover do carrinho</button></p>}
              </li>
            ))}
          </ul>
          <div className="self-start rounded-3xl bg-rosa-claro p-6">
            <p className="flex justify-between text-lg font-bold"><span>Subtotal</span><span>{reais(subtotal)}</span></p>
            <p className="mt-1 text-sm">A entrega é calculada na próxima etapa.</p>
            {!resumo.vendendo ? <p className="mt-4 font-semibold">A loja ainda não está recebendo pedidos. Volte em breve.</p>
              : problema ? <p className="mt-4 font-semibold">Ajuste os itens marcados para continuar.</p>
              : <Link href="/finalizar" className="botao mt-5 w-full">Finalizar pedido</Link>}
            <Link href="/#cardapio" className="link mt-4 block text-center">Continuar comprando</Link>
          </div>
        </div>
      )}
    </div>
  );
}
