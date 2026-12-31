import type { Metadata } from "next";
import Link from "next/link";
import { Menu } from "@/components/Menu";
import { exigirAdmin } from "@/lib/auth";
import { lerConfig, podeVender } from "@/lib/loja";
import { sair } from "../acoes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: { default: "Painel", template: "%s | Painel" }, robots: { index: false } };

export default async function Painel({ children }: { children: React.ReactNode }) {
  await exigirAdmin();
  const vendendo = podeVender(await lerConfig());
  return (
    <div className="pb-28 md:pb-16">
      <header className="bg-rosa">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
          <Link href="/" className="flex items-center gap-2 font-titulo text-xl"><img src="/logo.png" alt="" width={44} height={44} />Cafezinho Cremoso</Link>
          <Menu />
          <form action={sair}><button className="link min-h-11 px-2">Sair</button></form>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 pt-8">
        {!vendendo && <p className="aviso mb-6">A loja ainda não recebe pedidos. Para começar, <Link className="link" href="/admin/ajustes">cadastre sua chave Pix nos ajustes</Link>.</p>}
        {children}
      </main>
    </div>
  );
}
