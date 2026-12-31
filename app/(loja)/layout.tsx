import Link from "next/link";
import { BotaoCarrinho, CarrinhoProvider } from "@/components/Carrinho";
import { lerCategorias, lerConfig } from "@/lib/loja";
import { mostrarTelefone, normalizarTelefone } from "@/lib/telefone";

export const dynamic = "force-dynamic";

export default async function LayoutLoja({ children }: { children: React.ReactNode }) {
  const [c, categorias] = await Promise.all([lerConfig(), lerCategorias()]);
  const zap = normalizarTelefone(c.whatsapp);
  return (
    <CarrinhoProvider>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Ir para o conteúdo</a>
      <header className="bg-rosa">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-titulo text-lg leading-none sm:gap-3 sm:text-3xl"><img src="/logo.png" alt="" width={56} height={56} className="h-12 w-12 sm:h-14 sm:w-14" />Cafezinho Cremoso</Link>
          <nav aria-label="Principal" className="flex items-center gap-4 font-semibold sm:gap-6">
            <Link href="/#cardapio" className="hidden py-2 hover:underline sm:block">Cardápio</Link>
            <Link href="/acompanhar" className="hidden py-2 hover:underline sm:block">Meu pedido</Link>
            <BotaoCarrinho />
          </nav>
        </div>
      </header>
      <main id="conteudo">{children}</main>
      <footer className="no-escuro mt-20 bg-cafe text-rosa">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3">
          <div>
            <p className="font-titulo text-2xl">Cafezinho Cremoso</p>
            <p className="mt-2 max-w-xs">Cafezinho cremoso e quitandas congeladas.{c.cidade && ` Atendemos ${c.cidade}.`}</p>
          </div>
          <nav aria-label="Rodapé" className="flex flex-col items-start">
            <Link className="py-1.5 hover:underline" href="/#cardapio">Cardápio</Link>
            {categorias.map((k) => <Link key={k.id} className="py-1.5 hover:underline" href={`/cardapio/${k.slug}`}>{k.nome}</Link>)}
            <Link className="py-1.5 hover:underline" href="/acompanhar">Acompanhar pedido</Link>
            <Link className="py-1.5 hover:underline" href="/privacidade">Privacidade e trocas</Link>
          </nav>
          <div className="flex flex-col items-start">
            {zap && <a className="py-1.5 hover:underline" href={`https://wa.me/55${zap}`}>WhatsApp {mostrarTelefone(zap)}</a>}
            {c.instagram && <a className="py-1.5 hover:underline" href={`https://www.instagram.com/${c.instagram}`}>Instagram @{c.instagram}</a>}
          </div>
        </div>
      </footer>
    </CarrinhoProvider>
  );
}
