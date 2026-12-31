import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { BarraCarrinho } from "@/components/Carrinho";
import { Cardapio } from "@/components/Cardapio";
import { DadosEstruturados } from "@/components/DadosEstruturados";
import { lerCategorias, lerConfig, listarProdutos, urlSite } from "@/lib/loja";
import { dadosDaTrilha, descreverCategoria, encurtar, metadados } from "@/lib/seo";

const carregar = cache(async (slug: string) => {
  const [c, categorias, produtos] = await Promise.all([lerConfig(), lerCategorias(), listarProdutos({ categoria: slug })]);
  const categoria = categorias.find((k) => k.slug === slug);
  return categoria && { c, categorias, produtos, categoria, texto: produtos.length ? descreverCategoria(categoria, produtos, c) : "" };
});

export async function generateMetadata({ params }: PageProps<"/cardapio/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const d = await carregar(slug);
  if (!d) return {};
  return metadados({ titulo: d.categoria.nome, descricao: encurtar(d.texto || d.categoria.nome), caminho: `/cardapio/${slug}`, indexar: d.produtos.length > 0 });
}

export default async function PaginaCategoria({ params }: PageProps<"/cardapio/[slug]">) {
  const { slug } = await params;
  const d = await carregar(slug);
  if (!d) notFound();
  return (
    <>
      <DadosEstruturados dados={dadosDaTrilha(urlSite(), [["Início", "/"], [d.categoria.nome, `/cardapio/${slug}`]])} />
      <Cardapio titulo={d.categoria.nome} texto={d.texto} categorias={d.categorias} produtos={d.produtos} atual={slug} instagram={d.c.instagram} />
      <BarraCarrinho />
    </>
  );
}
