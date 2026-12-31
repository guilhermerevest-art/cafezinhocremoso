import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Foto } from "@/components/Arte";
import { Comprar } from "@/components/Carrinho";
import { reais } from "@/lib/dinheiro";
import { lerConfig, lerProduto } from "@/lib/loja";

export async function generateMetadata({ params }: PageProps<"/produto/[slug]">): Promise<Metadata> {
  const p = await lerProduto((await params).slug);
  if (!p) return {};
  return { title: p.nome, description: p.resumo || undefined, openGraph: { title: p.nome, description: p.resumo || undefined, images: p.imagens[0] ? [`/imagem/${p.imagens[0]}`] : undefined } };
}

export default async function PaginaProduto({ params }: PageProps<"/produto/[slug]">) {
  const p = await lerProduto((await params).slug);
  if (!p) notFound();
  const c = await lerConfig();
  const oferta = p.preco_antigo_centavos && p.preco_antigo_centavos > p.preco_centavos;
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <Link href="/#produtos" className="link inline-block py-2">Todos os produtos</Link>
      <div className="mt-4 grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="grid grid-cols-3 gap-3 self-start">
          <Foto id={p.imagens[0]} alt={p.nome} prioridade className="col-span-3 aspect-square w-full rounded-3xl" />
          {p.imagens.slice(1).map((id, i) => <a key={id} href={`/imagem/${id}`}><Foto id={id} alt={`${p.nome}, foto ${i + 2}`} className="aspect-square w-full rounded-2xl" /></a>)}
        </div>
        <div>
          {p.categoria && <p className="font-semibold text-cafe-claro">{p.categoria}</p>}
          <h1 className="mt-1 text-4xl sm:text-5xl">{p.nome}</h1>
          {p.resumo && <p className="mt-3 text-lg">{p.resumo}</p>}
          <p className="mt-5 text-3xl font-bold">{reais(p.preco_centavos)}{oferta ? <s className="ml-3 text-xl font-normal text-cafe-claro"><span className="sr-only">antes </span>{reais(p.preco_antigo_centavos!)}</s> : null}</p>
          <p className="mt-1 text-cafe-claro">
            {p.estoque === null ? "Feito sob encomenda." : p.estoque === 0 ? "" : p.estoque <= 3 ? (p.estoque === 1 ? "Última unidade." : `Restam ${p.estoque} unidades.`) : "Em estoque."} Pagamento por Pix.
          </p>
          {p.estoque === 0 ? <p className="aviso mt-6">Este produto está esgotado no momento.</p> : <Comprar id={p.id} nome={p.nome} max={Math.min(p.estoque ?? 50, 50)} />}
          {p.descricao && <div className="mt-6 border-t border-linha pt-6 leading-relaxed whitespace-pre-line">{p.descricao}</div>}
          <div className="mt-6 border-t border-linha pt-6">
            {c.entrega_ativa && <p>Entrega: {c.frete_centavos ? reais(c.frete_centavos) : "grátis"}{c.frete_centavos && c.frete_gratis_centavos ? `, grátis em pedidos a partir de ${reais(c.frete_gratis_centavos)}` : ""}. {c.entrega_info}</p>}
            {c.retirada_ativa && <p className="mt-1">Retirada grátis. {c.retirada_info}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
