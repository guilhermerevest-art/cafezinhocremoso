import "server-only";
import { cache } from "react";
import { db } from "./db";
import { normalizarChave } from "./pix";

export type Config = {
  pix_chave: string; pix_nome: string; pix_cidade: string; whatsapp: string; instagram: string;
  frete_centavos: number; frete_gratis_centavos: number | null; entrega_ativa: boolean; entrega_info: string;
  retirada_ativa: boolean; retirada_info: string; sobre: string; cidade: string; google_verificacao: string;
};
export type Categoria = { id: number; nome: string; slug: string; ordem: number };
export type Produto = {
  id: number; nome: string; tamanho: string; slug: string; resumo: string; descricao: string; preco_centavos: number;
  preco_antigo_centavos: number | null; estoque: number | null; categoria_id: number | null; categoria: string | null; categoria_slug: string | null;
  imagens: string[]; ilustracao: string; ativo: boolean; destaque: boolean; atualizado_em: Date;
};

export const lerConfig = cache(async () => (await db()<Config[]>`select * from loja.config where id = 1`)[0]);
export const podeVender = (c: Config) =>
  Boolean(normalizarChave(c.pix_chave) && c.pix_nome && c.pix_cidade && (c.entrega_ativa || c.retirada_ativa));

export const lerCategorias = cache(async () => db()<Categoria[]>`select * from loja.categorias order by ordem, nome`);

/** Fotos do produto; sem nenhuma, valem as de outro tamanho dele. */
export const fotosNaLoja = () => db()`case when p.imagens <> '{}' or p.tamanho = '' then p.imagens else coalesce((select o.imagens from loja.produtos o
  where o.ativo and o.imagens <> '{}' and o.tamanho <> '' and lower(o.nome) = lower(p.nome) and o.categoria_id is not distinct from p.categoria_id order by o.id limit 1), '{}') end as imagens`;

const colunas = (painel = false) => db()`p.id, p.nome, p.tamanho, p.slug, p.resumo, p.descricao, p.preco_centavos, p.preco_antigo_centavos,
  p.estoque, p.categoria_id, c.nome as categoria, c.slug as categoria_slug, ${painel ? db()`p.imagens` : fotosNaLoja()}, p.ilustracao, p.ativo, p.destaque, p.atualizado_em`;

export async function listarProdutos(f: { categoria?: string; busca?: string; inativos?: boolean } = {}) {
  const sql = db();
  const termo = f.busca ? `%${f.busca.slice(0, 60).replace(/[\\%_]/g, "\\$&")}%` : null;
  return sql<Produto[]>`select ${colunas(f.inativos)} from loja.produtos p left join loja.categorias c on c.id = p.categoria_id
    where true ${f.inativos ? sql`` : sql`and p.ativo`} ${f.categoria ? sql`and c.slug = ${f.categoria}` : sql``}
    ${termo ? sql`and (p.nome ilike ${termo} or p.resumo ilike ${termo})` : sql``}
    order by c.ordem nulls last, c.nome, p.destaque desc, p.id limit 300`;
}
export const lerProduto = cache(async (slug: string) =>
  (await db()<Produto[]>`select ${colunas()} from loja.produtos p left join loja.categorias c on c.id = p.categoria_id
    where p.slug = ${slug} and p.ativo`)[0]);
/** Outros tamanhos do mesmo produto, para a escolha na página dele. */
export async function lerTamanhos(p: Produto) {
  return db()<{ slug: string; tamanho: string; preco_centavos: number }[]>`select slug, tamanho, preco_centavos from loja.produtos
    where ativo and lower(nome) = lower(${p.nome}) and tamanho <> '' and categoria_id is not distinct from ${p.categoria_id} order by preco_centavos`;
}
/** Junta os tamanhos de um mesmo produto em uma só linha do cardápio. */
export function agrupar(l: Produto[]) {
  const m = new Map<string, Produto[]>();
  for (const p of l) {
    const k = p.tamanho ? `${p.categoria_id}|${p.nome.toLowerCase()}` : `#${p.id}`;
    m.set(k, [...(m.get(k) ?? []), p]);
  }
  return [...m.values()].map((g) => g.sort((a, b) => a.preco_centavos - b.preco_centavos));
}
export async function lerProdutoPorId(id: number) {
  return (await db()<Produto[]>`select ${colunas(true)} from loja.produtos p left join loja.categorias c on c.id = p.categoria_id where p.id = ${id}`)[0];
}

export const urlSite = () =>
  (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")).replace(/\/$/, "");
