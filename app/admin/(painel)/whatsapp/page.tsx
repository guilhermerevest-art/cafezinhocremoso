import type { Metadata } from "next";
import { Formulario } from "@/components/Formulario";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { lerConexao } from "@/lib/whatsapp";
import { desconectarWhatsapp, salvarAcessoWhatsapp, testarWhatsapp } from "../../acoes";
import { Conectar } from "./Conectar";

export const metadata: Metadata = { title: "WhatsApp" };
export default async function Whatsapp() {
  await exigirAdmin();
  // A chave nunca vai para o navegador, só a informação de que existe.
  const [[a], con] = await Promise.all([db()`select url, instancia, chave <> '' as tem_chave from loja.whatsapp where id = 1`, lerConexao()]);
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl">WhatsApp</h1>
      <p className="mt-2">Com o WhatsApp conectado, o cliente recebe um aviso a cada etapa do pedido e você recebe um aviso a cada pedido novo.</p>
      {con.estado === "conectado" ? (
        <section className="caixa mt-6">
          <h2 className="text-2xl">Conectado</h2>
          <p className="mt-2">Os avisos estão ativos. Envie um teste para conferir.</p>
          <div className="mt-4"><Formulario acao={testarWhatsapp} botao="Enviar teste" enviando="Enviando…"><div><label className="rotulo" htmlFor="telefone">Número com DDD</label><input id="telefone" name="telefone" type="tel" className="campo" /></div></Formulario></div>
          <div className="mt-6 border-t border-linha pt-6"><Formulario acao={desconectarWhatsapp} botao="Desconectar" enviando="Desconectando…" perigo confirmar="Os avisos de pedido vão parar até você conectar de novo." /></div>
        </section>
      ) : con.estado !== "sem_acesso" && (
        <section className="caixa mt-6">
          <h2 className="text-2xl">Conectar aparelho</h2>
          {con.erro ? <p role="alert" className="erro mt-4">{con.erro}</p> : <Conectar />}
        </section>
      )}
      <details className="caixa mt-6" open={con.estado === "sem_acesso" || con.estado === "erro"}>
        <summary className="font-titulo text-2xl">Acesso à Evolution API</summary>
        <div className="mt-4"><Formulario acao={salvarAcessoWhatsapp} botao="Salvar acesso" enviando="Testando…">
          <div><label className="rotulo" htmlFor="url">Endereço do servidor</label><input id="url" name="url" type="url" required defaultValue={a.url} placeholder="https://evolution.seusite.com.br" className="campo" /></div>
          <div><label className="rotulo" htmlFor="chave">Chave de acesso (API key)</label><input id="chave" name="chave" type="password" autoComplete="off" placeholder={a.tem_chave ? "Salva. Preencha só para trocar" : ""} className="campo" /></div>
          <div><label className="rotulo" htmlFor="instancia">Nome da instância</label><input id="instancia" name="instancia" required maxLength={50} defaultValue={a.instancia || "cafezinhocremoso"} aria-describedby="inst" className="campo" /><p id="inst" className="mt-1 text-sm text-cafe-claro">Se ela não existir, será criada ao conectar.</p></div>
        </Formulario></div>
      </details>
    </div>
  );
}
