import Link from "next/link";
import { BotaoCarrinho, CarrinhoProvider } from "@/components/Carrinho";
import { lerConfig } from "@/lib/loja";
import { mostrarTelefone, normalizarTelefone } from "@/lib/telefone";

export const dynamic = "force-dynamic";

export default async function LayoutLoja({ children }: { children: React.ReactNode }) {
  const c = await lerConfig();
  const zap = normalizarTelefone(c.whatsapp);
  return (
    <CarrinhoProvider>
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Ir para o conteúdo</a>
      <header className="bg-espuma">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-4">
          <Link href="/" className="font-titulo text-xl whitespace-nowrap sm:text-3xl">Cafezinho Cremoso</Link>
          <nav aria-label="Principal" className="flex items-center gap-4 font-semibold sm:gap-6">
            <Link href="/#produtos" className="hidden py-2 hover:underline sm:block">Produtos</Link>
            <Link href="/acompanhar" className="hidden py-2 hover:underline sm:block">Meu pedido</Link>
            <BotaoCarrinho />
          </nav>
        </div>
      </header>
      <main id="conteudo">{children}</main>
      <footer className="no-escuro mt-20 bg-cafe text-espuma">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:grid-cols-3">
          <div>
            <p className="font-titulo text-2xl">Cafezinho Cremoso</p>
            <p className="mt-2 max-w-xs">Peças artesanais e café com creme.</p>
          </div>
          <nav aria-label="Rodapé" className="flex flex-col items-start">
            <Link className="py-1.5 hover:underline" href="/#produtos">Produtos</Link>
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
