import Link from "next/link";
import { Espuma, Foto, Xicara } from "@/components/Arte";
import { AdicionarRapido, BarraCarrinho } from "@/components/Carrinho";
import { reais } from "@/lib/dinheiro";
import { agrupar, lerCategorias, lerConfig, listarProdutos, type Produto } from "@/lib/loja";

function Linha({ grupo }: { grupo: Produto[] }) {
  const p = grupo[0];
  const foto = grupo.find((x) => x.imagens[0])?.imagens[0];
  return (
    <li className="flex gap-4 rounded-3xl bg-white p-4">
      {foto && <Link href={`/produto/${p.slug}`} tabIndex={-1} aria-hidden className="shrink-0"><Foto id={foto} alt="" className="h-24 w-24 rounded-2xl sm:h-28 sm:w-28" /></Link>}
      <div className="flex min-w-0 grow flex-col justify-between gap-2">
        <div>
          <h3 className="text-lg leading-snug font-bold"><Link href={`/produto/${p.slug}`} className="hover:underline">{p.nome}</Link></h3>
          {p.resumo && <p className="text-sm text-cafe-claro">{p.resumo}</p>}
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

export default async function Inicio({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const um = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
  const categoria = um(sp.categoria), busca = um(sp.busca).trim();
  const [c, categorias, produtos] = await Promise.all([lerConfig(), lerCategorias(), listarProdutos({ categoria, busca })]);
  const secoes = [...Map.groupBy(produtos, (p) => p.categoria ?? "")];
  const filtrando = Boolean(categoria || busca);
  const filtro = (ativo: boolean) => `inline-flex min-h-11 items-center rounded-full border-2 border-rosa-forte px-4 font-semibold ${ativo ? "bg-rosa-forte text-white" : "text-rosa-forte hover:bg-rosa-claro"}`;
  return (
    <>
      {!filtrando && (
        <section className="bg-menta">
          <Espuma className="text-rosa" />
          <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 pt-6 pb-16 md:grid-cols-[1.2fr_1fr] md:pb-20">
            <div>
              <h1 className="text-[clamp(2.7rem,8vw,5.2rem)]">Seu cafezinho, bem cremoso.</h1>
              <p className="mt-5 max-w-md text-lg">Escolha o sabor do café, leve as quitandas congeladas e receba em casa.</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a href="#cardapio" className="inline-flex min-h-12 items-center rounded-full bg-rosa-forte px-7 font-semibold text-white hover:bg-rosa-forte-escuro">Ver cardápio</a>
                <Link href="/acompanhar" className="py-2 font-semibold underline underline-offset-4">Acompanhar meu pedido</Link>
              </div>
            </div>
            <Xicara completa className="mx-auto w-4/5 max-w-md md:w-full" />
          </div>
        </section>
      )}
      <section id="cardapio" className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-14">
        {filtrando ? <h1 className="text-4xl sm:text-5xl">Cardápio</h1> : <h2 className="text-4xl sm:text-5xl">Cardápio</h2>}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          {categorias.length > 0 && (
            <nav aria-label="Categorias" className="flex flex-wrap gap-2">
              <Link href="/#cardapio" className={filtro(!categoria)} aria-current={!categoria ? "true" : undefined}>Tudo</Link>
              {categorias.map((k) => <Link key={k.id} href={`/?categoria=${k.slug}#cardapio`} className={filtro(k.slug === categoria)} aria-current={k.slug === categoria ? "true" : undefined}>{k.nome}</Link>)}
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
          secoes.map(([nome, lista]) => (
            <section key={nome} className="mt-10" aria-label={nome || "Outros"}>
              {(nome || secoes.length > 1) && <h2 className="text-3xl text-rosa-forte sm:text-4xl">{nome || "Outros"}</h2>}
              <ul className="mt-4 grid gap-3 md:grid-cols-2 lg:grid-cols-3">{agrupar(lista).map((g) => <Linha key={g[0].id} grupo={g} />)}</ul>
            </section>
          ))
        ) : (
          <div className="mt-8 rounded-3xl bg-rosa-claro p-8 sm:p-12">
            <p className="font-titulo text-2xl">{filtrando ? "Nada encontrado por aqui." : "Os primeiros produtos estão chegando."}</p>
            <p className="mt-2">{filtrando ? <Link className="link" href="/#cardapio">Ver o cardápio completo</Link>
              : c.instagram ? <a className="link" href={`https://www.instagram.com/${c.instagram}`}>Acompanhe as novidades no Instagram</a> : "Volte em breve."}</p>
          </div>
        )}
      </section>
      {!filtrando && (
        <section className="mx-auto mt-20 max-w-6xl px-4">
          <h2 className="text-4xl sm:text-5xl">Como comprar</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {[["Escolha", "Coloque no carrinho o que você gostou e informe onde quer receber."],
              ["Pague com Pix", "O código aparece assim que o pedido é feito. É só copiar e colar no app do seu banco."],
              ["Acompanhe", "A página do pedido mostra cada etapa, do pagamento à entrega."]].map(([t, d], i) => (
              <li key={t} className="border-t-4 border-rosa-forte pt-4"><h3 className="text-xl font-bold">{i + 1}. {t}</h3><p className="mt-1">{d}</p></li>
            ))}
          </ol>
        </section>
      )}
      {!filtrando && c.sobre && (
        <section className="mx-auto mt-20 max-w-6xl px-4">
          <div className="rounded-3xl bg-rosa-claro p-8 sm:p-12"><h2 className="text-4xl">Nossa história</h2><p className="mt-4 max-w-2xl text-lg whitespace-pre-line">{c.sobre}</p></div>
        </section>
      )}
      <BarraCarrinho />
    </>
  );
}
