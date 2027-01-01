import Link from "next/link";
import { Foto } from "@/components/Arte";
import { AdicionarRapido } from "@/components/Carrinho";
import { BotaoCompartilhar } from "@/components/Compartilhar";
import { textoProduto } from "@/lib/compartilhar";
import { reais } from "@/lib/dinheiro";
import { agrupar, urlSite, type Categoria, type Produto } from "@/lib/loja";
import { nomeCompleto } from "@/lib/seo";

function Linha({ grupo }: { grupo: Produto[] }) {
  const p = grupo[0];
  const foto = grupo.find((x) => x.imagens[0])?.imagens[0], ilustracao = grupo.find((x) => x.ilustracao)?.ilustracao;
  return (
    <li className="flex gap-4 rounded-3xl bg-white p-4">
      <Link href={`/produto/${p.slug}`} tabIndex={-1} aria-hidden className="shrink-0"><Foto id={foto} ilustracao={ilustracao} alt="" tamanhos="112px" className="h-24 w-24 rounded-2xl sm:h-28 sm:w-28" /></Link>
      <div className="flex min-w-0 grow flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-1">
          <div className="min-w-0">
            <h3 className="text-lg leading-snug font-bold"><Link href={`/produto/${p.slug}`} className="hover:underline">{p.nome}</Link></h3>
            {p.resumo && <p className="text-sm text-cafe-claro">{p.resumo}</p>}
          </div>
          <BotaoCompartilhar titulo={p.nome} texto={textoProduto(nomeCompleto(p), p.preco_centavos)} url={`${urlSite()}/produto/${p.slug}`} />
        </div>
        <ul className="space-y-2">
          {grupo.map((o) => {
            const oferta = o.preco_antigo_centavos && o.preco_antigo_centavos > o.preco_centavos;
            return (
              <li key={o.id} className="flex items-center justify-between gap-2">
                <span className="leading-tight">{o.tamanho && <span className="block text-sm">{o.tamanho}</span>}<strong className="text-rosa-forte">{reais(o.preco_centavos)}</strong>{oferta ? <s className="ml-2 text-sm text-cafe-claro"><span className="sr-only">antes </span>{reais(o.preco_antigo_centavos!)}</s> : null}</span>
                <AdicionarRapido id={o.id} nome={o.tamanho ? `${o.nome}, ${o.tamanho}` : o.nome} max={Math.min(o.estoque ?? 50, 50)} />
              </li>
            );
          })}
        </ul>
      </div>
    </li>
  );
}

export function Cardapio({ titulo, nivel: Titulo = "h1", texto, categorias, produtos, atual, busca = "", instagram }: {
  titulo: string; nivel?: "h1" | "h2"; texto?: string; categorias: Categoria[]; produtos: Produto[]; atual?: string; busca?: string; instagram: string;
}) {
  const secoes = [...Map.groupBy(produtos, (p) => p.categoria ?? "")];
  const filtrando = Boolean(atual || busca);
  const filtro = (ativo: boolean) => `inline-flex min-h-11 items-center rounded-full border-2 border-rosa-forte px-4 font-semibold ${ativo ? "bg-rosa-forte text-white" : "text-rosa-forte hover:bg-rosa-claro"}`;
  return (
    <section id="cardapio" className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-14">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Titulo className="text-4xl sm:text-5xl">{titulo}</Titulo>
        {!busca && produtos.length > 0 && <BotaoCompartilhar rotulo={atual ? "Compartilhar" : "Compartilhar cardápio"} titulo={atual ? titulo : "o cardápio"} texto={atual ? `${titulo} na Cafezinho Cremoso` : "Cardápio da Cafezinho Cremoso"} url={atual ? `${urlSite()}/cardapio/${atual}` : `${urlSite()}/`} />}
      </div>
      {texto && <p className="mt-3 max-w-2xl text-lg">{texto}</p>}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        {categorias.length > 0 && (
          <nav aria-label="Categorias" className="flex flex-wrap gap-2">
            <Link href="/#cardapio" className={filtro(!atual && !busca)} aria-current={!atual && !busca ? "true" : undefined}>Tudo</Link>
            {categorias.map((k) => <Link key={k.id} href={`/cardapio/${k.slug}`} className={filtro(k.slug === atual)} aria-current={k.slug === atual ? "page" : undefined}>{k.nome}</Link>)}
          </nav>
        )}
        {(produtos.length > 0 || filtrando) && (
          <form action="/#cardapio" role="search" className="flex w-full gap-2 sm:w-auto">
            <label className="grow"><span className="sr-only">Buscar sabor ou quitanda</span><input type="search" name="busca" defaultValue={busca} placeholder="Buscar sabor" maxLength={60} className="campo !mt-0" /></label>
            <button className="botao-leve">Buscar</button>
          </form>
        )}
      </div>
      {produtos.length > 0 ? (
        <>
        {secoes.map(([nome, lista]) => (
          <section key={nome} className="mt-10" aria-label={nome || "Outros"}>
            {!atual && (nome || secoes.length > 1) && <h2 className="text-3xl text-rosa-forte sm:text-4xl">{nome || "Outros"}</h2>}
            <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">{agrupar(lista).map((g) => <Linha key={g[0].id} grupo={g} />)}</ul>
          </section>
        ))}
        {produtos.some((p) => !p.imagens.length && p.ilustracao) && <p className="mt-6 text-sm text-cafe-claro">Imagens meramente ilustrativas.</p>}
        </>
      ) : (
        <div className="mt-8 rounded-3xl bg-rosa-claro p-8 sm:p-12">
          <p className="font-titulo text-2xl">{filtrando ? "Nada encontrado por aqui." : "Os primeiros produtos estão chegando."}</p>
          <p className="mt-2">{filtrando ? <Link className="link" href="/#cardapio">Ver o cardápio completo</Link>
            : instagram ? <a className="link" href={`https://www.instagram.com/${instagram}`}>Acompanhe as novidades no Instagram</a> : "Volte em breve."}</p>
        </div>
      )}
    </section>
  );
}
