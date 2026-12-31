import Link from "next/link";
import { Caneca, Espuma, Foto } from "@/components/Arte";
import { reais } from "@/lib/dinheiro";
import { lerCategorias, lerConfig, listarProdutos, type Produto } from "@/lib/loja";

function Cartao({ p, prioridade }: { p: Produto; prioridade: boolean }) {
  const esgotado = p.estoque === 0;
  return (
    <li>
      <Link href={`/produto/${p.slug}`} className="group block">
        <div className="relative overflow-hidden rounded-3xl">
          <Foto id={p.imagens[0]} alt={p.nome} prioridade={prioridade} className="aspect-square w-full transition-transform duration-300 group-hover:scale-[1.03]" />
          {esgotado ? <span className="absolute top-3 left-3 rounded-full bg-cafe px-3 py-1 text-sm font-semibold text-white">Esgotado</span>
            : p.preco_antigo_centavos && p.preco_antigo_centavos > p.preco_centavos ? <span className="absolute top-3 left-3 rounded-full bg-chita px-3 py-1 text-sm font-semibold text-white">Oferta</span> : null}
        </div>
        <h3 className="mt-3 text-lg leading-snug font-semibold group-hover:underline">{p.nome}</h3>
        {p.resumo && <p className="mt-0.5 line-clamp-2 text-cafe-claro">{p.resumo}</p>}
        <p className="mt-1 text-lg font-bold">
          {reais(p.preco_centavos)}
          {p.preco_antigo_centavos && p.preco_antigo_centavos > p.preco_centavos ? <s className="ml-2 text-base font-normal text-cafe-claro"><span className="sr-only">antes </span>{reais(p.preco_antigo_centavos)}</s> : null}
        </p>
      </Link>
    </li>
  );
}

export default async function Inicio({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const um = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");
  const categoria = um(sp.categoria), busca = um(sp.busca).trim();
  const [c, categorias, produtos] = await Promise.all([lerConfig(), lerCategorias(), listarProdutos({ categoria, busca })]);
  const filtrando = Boolean(categoria || busca);
  const filtro = (ativo: boolean) => `inline-flex min-h-11 items-center rounded-full border-2 border-cobalto px-4 font-semibold ${ativo ? "bg-cobalto text-white" : "text-cobalto hover:bg-espuma"}`;
  return (
    <>
      {!filtrando && (
        <section className="no-escuro bg-cafe text-espuma">
          <Espuma className="text-espuma" />
          <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 pt-6 pb-16 md:grid-cols-[1.2fr_1fr] md:pb-20">
            <div>
              <h1 className="text-[clamp(2.7rem,8vw,5.2rem)]">Feito à mão, servido com creme.</h1>
              <p className="mt-5 max-w-md text-lg">Peças artesanais e cafezinho cremoso para a sua mesa ou para dar de presente.</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a href="#produtos" className="inline-flex min-h-12 items-center rounded-full bg-espuma px-7 font-semibold text-cafe hover:bg-white">Ver produtos</a>
                <Link href="/acompanhar" className="py-2 font-semibold underline underline-offset-4">Acompanhar meu pedido</Link>
              </div>
            </div>
            <Caneca vapor className="mx-auto w-3/5 max-w-sm md:w-full" />
          </div>
        </section>
      )}
      <section id="produtos" className="mx-auto max-w-6xl scroll-mt-4 px-4 pt-14">
        {filtrando ? <h1 className="text-4xl sm:text-5xl">Produtos</h1> : <h2 className="text-4xl sm:text-5xl">Produtos</h2>}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          {categorias.length > 0 && (
            <nav aria-label="Categorias" className="flex flex-wrap gap-2">
              <Link href="/#produtos" className={filtro(!categoria)} aria-current={!categoria ? "true" : undefined}>Tudo</Link>
              {categorias.map((k) => <Link key={k.id} href={`/?categoria=${k.slug}#produtos`} className={filtro(k.slug === categoria)} aria-current={k.slug === categoria ? "true" : undefined}>{k.nome}</Link>)}
            </nav>
          )}
          {(produtos.length > 0 || filtrando) && (
            <form action="/#produtos" role="search" className="flex w-full gap-2 sm:w-auto">
              <label className="grow"><span className="sr-only">Buscar produto</span><input type="search" name="busca" defaultValue={busca} placeholder="Buscar produto" maxLength={60} className="campo !mt-0" /></label>
              <button className="botao-leve">Buscar</button>
            </form>
          )}
        </div>
        {produtos.length > 0 ? (
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-7">{produtos.map((p, i) => <Cartao key={p.id} p={p} prioridade={i < 2} />)}</ul>
        ) : (
          <div className="mt-8 rounded-3xl bg-espuma p-8 sm:p-12">
            <p className="font-titulo text-2xl">{filtrando ? "Nada encontrado por aqui." : "Os primeiros produtos estão chegando."}</p>
            <p className="mt-2">{filtrando ? <Link className="link" href="/#produtos">Ver todos os produtos</Link>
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
              <li key={t} className="border-t-4 border-cobalto pt-4"><h3 className="text-xl font-bold">{i + 1}. {t}</h3><p className="mt-1">{d}</p></li>
            ))}
          </ol>
        </section>
      )}
      {!filtrando && c.sobre && (
        <section className="mx-auto mt-20 max-w-6xl px-4">
          <div className="rounded-3xl bg-espuma p-8 sm:p-12"><h2 className="text-4xl">Nossa história</h2><p className="mt-4 max-w-2xl text-lg whitespace-pre-line">{c.sobre}</p></div>
        </section>
      )}
    </>
  );
}
