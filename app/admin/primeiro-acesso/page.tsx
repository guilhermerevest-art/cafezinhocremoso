import type { Metadata } from "next";
import Link from "next/link";
import { Formulario } from "@/components/Formulario";
import { db } from "@/lib/db";
import { primeiroAcesso } from "../acoes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Primeiro acesso", robots: { index: false } };
export default async function PrimeiroAcesso({ searchParams }: PageProps<"/admin/primeiro-acesso">) {
  const token = (await searchParams).token;
  const [ja] = await db()`select 1 from loja.admins limit 1`;
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-4xl">Primeiro acesso</h1>
      {ja ? <p className="mt-4">O acesso já foi criado. <Link className="link" href="/admin/entrar">Entrar no painel</Link></p> : (
        <div className="mt-6"><Formulario acao={primeiroAcesso} botao="Criar meu acesso">
          <input type="hidden" name="token" value={typeof token === "string" ? token : ""} />
          <div><label className="rotulo" htmlFor="email">Seu e-mail</label><input id="email" name="email" type="email" autoComplete="username" required className="campo" /></div>
          <div><label className="rotulo" htmlFor="senha">Crie uma senha (10 caracteres ou mais)</label><input id="senha" name="senha" type="password" autoComplete="new-password" minLength={10} required className="campo" /></div>
        </Formulario></div>
      )}
    </main>
  );
}
