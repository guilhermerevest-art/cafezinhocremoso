import type { Metadata } from "next";
import Link from "next/link";
import { permanentRedirect } from "next/navigation";
import { Espuma, Xicara } from "@/components/Arte";
import { BarraCarrinho } from "@/components/Carrinho";
import { Cardapio } from "@/components/Cardapio";
import { DadosEstruturados } from "@/components/DadosEstruturados";
import { lerCategorias, lerConfig, listarProdutos, urlSite } from "@/lib/loja";
import { comoReceber, dadosDaLoja, encurtar, MARCA, metadados } from "@/lib/seo";
import { normalizarTelefone } from "@/lib/telefone";

const um = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim() : "");

export async function generateMetadata({ searchParams }: PageProps<"/">): Promise<Metadata> {
  const [sp, c] = await Promise.all([searchParams, lerConfig()]);
  const busca = um(sp.busca);
  if (busca) return metadados({ titulo: `Busca: ${busca.slice(0, 60)}`, descricao: "Resultado da busca no cardápio.", caminho: "/", indexar: false });
  return {
    ...metadados({
      titulo: c.cidade ? `Café cremoso e pão de queijo em ${c.cidade} | ${MARCA}` : `Café cremoso e pão de queijo congelado | ${MARCA}`, completo: true,
      descricao: encurtar(`Café cremoso em vários sabores, linha fit sem açúcar e quitandas congeladas${c.cidade ? ` em ${c.cidade}` : ""}. Peça pelo site, pague com Pix e ${comoReceber(c)}.`),
      caminho: "/",
    }),
    ...(c.google_verificacao && { verification: { google: c.google_verificacao } }),
  };
}

export default async function Inicio({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  // Endereço antigo das categorias.
  if (um(sp.categoria)) permanentRedirect(`/cardapio/${encodeURIComponent(um(sp.categoria))}`);
  const busca = um(sp.busca), filtrando = Boolean(busca);
  const [c, categorias, produtos] = await Promise.all([lerConfig(), lerCategorias(), listarProdutos({ busca })]);
  return (
    <>
      {!filtrando && <DadosEstruturados dados={dadosDaLoja(urlSite(), c, normalizarTelefone(c.whatsapp))} />}
      {!filtrando && (
        <section className="bg-menta">
          <Espuma className="text-rosa" />
          <div className="mx-auto grid max-w-6xl items-center gap-6 px-4 pt-6 pb-16 md:grid-cols-[1.2fr_1fr] md:pb-20">
            <div>
              <h1 className="text-[clamp(2.7rem,8vw,5.2rem)]">Seu cafezinho, bem cremoso.</h1>
              <p className="mt-5 max-w-md text-lg">Café cremoso em vários sabores, linha fit sem açúcar e quitandas congeladas. Escolha, pague com Pix e {comoReceber(c)}.</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <a href="#cardapio" className="inline-flex min-h-12 items-center rounded-full bg-rosa-forte px-7 font-semibold text-white hover:bg-rosa-forte-escuro">Ver cardápio</a>
                <Link href="/acompanhar" className="py-2 font-semibold underline underline-offset-4">Acompanhar meu pedido</Link>
              </div>
            </div>
            <Xicara completa className="mx-auto w-4/5 max-w-md md:w-full" />
          </div>
        </section>
      )}
      <Cardapio titulo="Cardápio" nivel={filtrando ? "h1" : "h2"} categorias={categorias} produtos={produtos} busca={busca} instagram={c.instagram} />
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
