import type { Metadata } from "next";
import { reais } from "./dinheiro.ts";
import type { Categoria, Config, Produto } from "./loja";

export const MARCA = "Cafezinho Cremoso";
const preco = (c: number) => reais(c).replace(/\u00a0/g, " ");
const reaisLd = (c: number) => (c / 100).toFixed(2);

/** Corta na última palavra inteira, para o Google não cortar no meio. */
export function encurtar(texto: string, max = 158) {
  const t = texto.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  return `${t.slice(0, max).replace(/\s+\S*$/, "").replace(/[,.;:]$/, "")}…`;
}

export function comoReceber(c: Config) {
  return c.entrega_ativa ? "receba em casa" : "retire com a gente";
}
const atendemos = (c: Config) => (c.cidade ? ` Atendemos ${c.cidade}.` : "");

export const nomeCompleto = (p: Pick<Produto, "nome" | "tamanho">) => (p.tamanho ? `${p.nome} ${p.tamanho}` : p.nome);

export function descreverProduto(p: Produto, c: Config) {
  const inicio = `${nomeCompleto(p)} por ${preco(p.preco_centavos)}.`;
  const texto = (p.descricao || p.resumo).replace(/\s+/g, " ").trim();
  const meio = texto ? ` ${texto.replace(/[.\s]+$/, "")}.` : p.categoria ? ` ${p.categoria} da ${MARCA}.` : "";
  return encurtar(`${inicio}${meio} Peça pelo site, pague com Pix e ${comoReceber(c)}.${atendemos(c)}`);
}

export function descreverCategoria(k: Categoria, produtos: Produto[], c: Config) {
  const nomes = [...new Set(produtos.map((p) => p.nome))];
  const menor = Math.min(...produtos.map((p) => p.preco_centavos));
  const lista = nomes.length > 3 ? `${nomes.slice(0, 2).join(", ")} e mais ${nomes.length - 2} opções` : nomes.join(", ");
  return `${k.nome}: ${lista}, a partir de ${preco(menor)}. Pague com Pix e ${comoReceber(c)}.${atendemos(c)}`;
}

/** Metadados de uma página pública: endereço oficial, busca e cartão de compartilhamento. */
export function metadados(p: { titulo: string; completo?: boolean; descricao: string; caminho: string; imagem?: string; indexar?: boolean }): Metadata {
  const imagem = p.imagem ? { url: p.imagem, alt: p.titulo } : { url: "/compartilhar.png", width: 1200, height: 630, alt: MARCA };
  return {
    title: p.completo ? { absolute: p.titulo } : p.titulo,
    description: p.descricao,
    ...(p.indexar !== false && { alternates: { canonical: p.caminho } }),
    robots: p.indexar === false ? { index: false, follow: true } : { index: true, follow: true, "max-image-preview": "large" },
    openGraph: { siteName: MARCA, locale: "pt_BR", type: "website", url: p.caminho, title: p.titulo, description: p.descricao, images: [imagem] },
    twitter: { card: "summary_large_image", title: p.titulo, description: p.descricao, images: [imagem] },
  };
}

/** Aceita só o código ou a etiqueta <meta> inteira copiada do Search Console. Inválido vira null. */
export function lerVerificacao(texto: string) {
  const t = (/content\s*=\s*["']([^"']+)["']/i.exec(texto)?.[1] ?? texto).trim().replace(/^google-site-verification=/, "");
  return t === "" || /^[\w-]{20,100}$/.test(t) ? t : null;
}

export function dadosDaLoja(base: string, c: Config, telefone: string | null) {
  const loja = {
    "@type": "OnlineStore", "@id": `${base}/#loja`, name: MARCA, url: `${base}/`, logo: `${base}/logo.png`, image: `${base}/compartilhar.png`,
    ...(c.sobre && { description: encurtar(c.sobre, 300) }),
    ...(c.instagram && { sameAs: [`https://www.instagram.com/${c.instagram}`] }),
    ...(c.cidade && { areaServed: c.cidade }),
    ...(telefone && { contactPoint: { "@type": "ContactPoint", contactType: "customer service", telephone: `+55${telefone}`, availableLanguage: "pt-BR" } }),
  };
  return {
    "@context": "https://schema.org",
    "@graph": [loja, { "@type": "WebSite", "@id": `${base}/#site`, name: MARCA, url: `${base}/`, inLanguage: "pt-BR", publisher: { "@id": loja["@id"] } }],
  };
}

export function dadosDaTrilha(base: string, itens: [nome: string, caminho: string][]) {
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: itens.map(([name, caminho], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${base}${caminho}` })),
  };
}

export function dadosDoProduto(base: string, p: Produto, tamanhos: { slug: string }[], descricao: string) {
  const url = `${base}/produto/${p.slug}`;
  const produto = {
    "@type": "Product", "@id": `${url}#produto`, name: nomeCompleto(p), description: p.descricao || descricao, sku: String(p.id), url,
    ...(p.imagens.length && { image: p.imagens.map((id) => `${base}/imagem/${id}`) }),
    ...(p.categoria && { category: p.categoria }),
    ...(p.tamanho && { size: p.tamanho }),
    brand: { "@type": "Brand", name: MARCA },
    offers: {
      "@type": "Offer", url, price: reaisLd(p.preco_centavos), priceCurrency: "BRL", itemCondition: "https://schema.org/NewCondition",
      availability: `https://schema.org/${p.estoque === 0 ? "OutOfStock" : "InStock"}`, seller: { "@id": `${base}/#loja`, "@type": "Organization", name: MARCA },
    },
  };
  if (tamanhos.length < 2) return { "@context": "https://schema.org", ...produto };
  // Tamanhos em páginas separadas: o Google pede o grupo, com os outros tamanhos só pelo endereço.
  const grupo = tamanhos.map((t) => t.slug).sort()[0];
  return {
    "@context": "https://schema.org", "@type": "ProductGroup", "@id": `${base}/produto/${grupo}#grupo`, productGroupID: grupo, name: p.nome,
    description: p.descricao || descricao, brand: produto.brand, variesBy: ["https://schema.org/size"],
    hasVariant: [produto, ...tamanhos.filter((t) => t.slug !== p.slug).map((t) => ({ "@type": "Product", url: `${base}/produto/${t.slug}` }))],
  };
}

/** O texto vem do painel: "<" escapado impede fechar a etiqueta <script>. */
export const paraScript = (dados: object) => JSON.stringify(dados).replace(/</g, "\\u003c");
