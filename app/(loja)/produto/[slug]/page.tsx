import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Foto } from "@/components/Arte";
import { Comprar } from "@/components/Carrinho";
import { Compartilhar } from "@/components/Compartilhar";
import { enderecoIlustracao, textoProduto } from "@/lib/compartilhar";
import { reais } from "@/lib/dinheiro";
import { DadosEstruturados } from "@/components/DadosEstruturados";
import { lerConfig, lerProduto, lerTamanhos, urlSite } from "@/lib/loja";
import { dadosDaTrilha, dadosDoProduto, descreverProduto, metadados, nomeCompleto } from "@/lib/seo";

export async function generateMetadata({ params }: PageProps<"/produto/[slug]">): Promise<Metadata> {
  const p = await lerProduto((await params).slug);
  if (!p) return {};
  return metadados({ titulo: nomeCompleto(p), descricao: descreverProduto(p, await lerConfig()), caminho: `/produto/${p.slug}`, imagem: p.imagens[0] ? `/imagem/${p.imagens[0]}` : p.ilustracao ? enderecoIlustracao(p.ilustracao) : undefined });
}

export default async function PaginaProduto({ params }: PageProps<"/produto/[slug]">) {
  const p = await lerProduto((await params).slug);
  if (!p) notFound();
  const [c, tamanhos] = await Promise.all([lerConfig(), lerTamanhos(p)]);
  const oferta = p.preco_antigo_centavos && p.preco_antigo_centavos > p.preco_centavos;
  const trilha: [string, string][] = [["Início", "/"], [nomeCompleto(p), `/produto/${p.slug}`]];
  if (p.categoria) trilha.splice(1, 0, [p.categoria, `/cardapio/${p.categoria_slug}`]);
  return (
    <div className="mx-auto max-w-6xl px-4 pt-6">
      <DadosEstruturados dados={dadosDoProduto(urlSite(), p, tamanhos, descreverProduto(p, c))} />
      <DadosEstruturados dados={dadosDaTrilha(urlSite(), trilha)} />
      <nav aria-label="Você está em" className="flex flex-wrap items-center gap-2">
        <Link href="/#cardapio" className="link inline-block py-2">Cardápio</Link>
        {p.categoria && <><span aria-hidden>/</span><Link href={`/cardapio/${p.categoria_slug}`} className="link inline-block py-2">{p.categoria}</Link></>}
      </nav>
      <div className="mt-4 grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="grid grid-cols-3 gap-3 self-start">
          <Foto id={p.imagens[0]} ilustracao={p.ilustracao} alt={nomeCompleto(p)} prioridade tamanhos="(min-width: 768px) 560px, 100vw" className="col-span-3 aspect-square w-full rounded-3xl" />
          {!p.imagens.length && p.ilustracao && <p className="col-span-3 text-sm text-cafe-claro">Imagem meramente ilustrativa.</p>}
          {p.imagens.slice(1).map((id, i) => <a key={id} href={`/imagem/${id}`}><Foto id={id} alt={`${p.nome}, foto ${i + 2}`} tamanhos="(min-width: 768px) 180px, 33vw" className="aspect-square w-full rounded-2xl" /></a>)}
        </div>
        <div>
          <h1 className="mt-1 text-4xl sm:text-5xl">{nomeCompleto(p)}</h1>
          {p.resumo && <p className="mt-3 text-lg">{p.resumo}</p>}
          <p className="mt-5 text-3xl font-bold">{reais(p.preco_centavos)}{oferta ? <s className="ml-3 text-xl font-normal text-cafe-claro"><span className="sr-only">antes </span>{reais(p.preco_antigo_centavos!)}</s> : null}</p>
          <p className="mt-1 text-cafe-claro">
            {p.estoque === null ? "" : p.estoque === 0 ? "" : p.estoque <= 3 ? (p.estoque === 1 ? "Última unidade." : `Restam ${p.estoque} unidades.`) : "Em estoque."} Pagamento por Pix.
          </p>
          {tamanhos.length > 1 && (
            <nav aria-label="Tamanho" className="mt-5 flex flex-wrap gap-2">
              {tamanhos.map((t) => <Link key={t.slug} href={`/produto/${t.slug}`} replace scroll={false} aria-current={t.slug === p.slug ? "true" : undefined} className={`inline-flex min-h-11 items-center rounded-full border-2 border-rosa-forte px-4 font-semibold ${t.slug === p.slug ? "bg-rosa-forte text-white" : "bg-white text-rosa-forte"}`}>{t.tamanho}</Link>)}
            </nav>
          )}
          {p.estoque === 0 ? <p className="aviso mt-6">Este produto está esgotado no momento.</p> : <Comprar key={p.id} id={p.id} nome={p.nome} max={Math.min(p.estoque ?? 50, 50)} />}
          {p.descricao && <div className="mt-6 border-t border-linha pt-6 leading-relaxed whitespace-pre-line">{p.descricao}</div>}
          <div className="mt-6 border-t border-linha pt-6">
            {c.entrega_ativa && <p>Entrega: {c.frete_centavos ? reais(c.frete_centavos) : "grátis"}{c.frete_centavos && c.frete_gratis_centavos ? `, grátis em pedidos a partir de ${reais(c.frete_gratis_centavos)}` : ""}. {c.entrega_info}</p>}
            {c.retirada_ativa && <p className="mt-1">Retirada grátis. {c.retirada_info}</p>}
          </div>
          <Compartilhar titulo={nomeCompleto(p)} texto={textoProduto(nomeCompleto(p), p.preco_centavos)} url={`${urlSite()}/produto/${p.slug}`} />
        </div>
      </div>
    </div>
  );
}
