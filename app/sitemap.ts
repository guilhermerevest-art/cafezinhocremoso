import type { MetadataRoute } from "next";
import { lerCategorias, listarProdutos, urlSite, type Produto } from "@/lib/loja";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = urlSite();
  const [categorias, produtos] = await Promise.all([lerCategorias(), listarProdutos()]);
  const recente = (l: Produto[]) => (l.length ? new Date(Math.max(...l.map((p) => p.atualizado_em.getTime()))) : undefined);
  return [
    { url: `${base}/`, lastModified: recente(produtos) },
    ...categorias.map((k) => ({ k, l: produtos.filter((p) => p.categoria_id === k.id) })).filter(({ l }) => l.length)
      .map(({ k, l }) => ({ url: `${base}/cardapio/${k.slug}`, lastModified: recente(l) })),
    ...produtos.map((p) => ({ url: `${base}/produto/${p.slug}`, lastModified: p.atualizado_em, images: p.imagens.map((id) => `${base}/imagem/${id}`) })),
    { url: `${base}/privacidade` },
  ];
}
