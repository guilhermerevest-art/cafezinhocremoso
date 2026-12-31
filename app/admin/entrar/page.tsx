import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Formulario } from "@/components/Formulario";
import { lerAdmin } from "@/lib/auth";
import { entrar } from "../acoes";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Entrar no painel", robots: { index: false } };
export default async function Entrar() {
  if (await lerAdmin()) redirect("/admin");
  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-4xl">Entrar no painel</h1>
      <div className="mt-6"><Formulario acao={entrar} botao="Entrar" enviando="Entrando…">
        <div><label className="rotulo" htmlFor="email">E-mail</label><input id="email" name="email" type="email" autoComplete="username" required className="campo" /></div>
        <div><label className="rotulo" htmlFor="senha">Senha</label><input id="senha" name="senha" type="password" autoComplete="current-password" required className="campo" /></div>
      </Formulario></div>
    </main>
  );
}
