import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Formulario } from "@/components/Formulario";
import { exigirAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { reais } from "@/lib/dinheiro";
import { lerPedido } from "@/lib/pedidos";
import { etapas, STATUS, type Status } from "@/lib/status";
import { mostrarTelefone } from "@/lib/telefone";
import { lerAcesso } from "@/lib/whatsapp";
import { salvarPedido } from "../../../acoes";

export const metadata: Metadata = { title: "Pedido" };
const quando = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });

export default async function PedidoAdmin({ params }: PageProps<"/admin/pedidos/[id]">) {
  await exigirAdmin();
  const id = (await params).id;
  const p = /^\d{1,9}$/.test(id) ? await lerPedido({ id: Number(id) }) : null;
  if (!p) notFound();
  const avisos = await db()`select destino, evento, ok, erro, em from loja.mensagens where pedido_id = ${p.id} order by id desc limit 20`;
  const conectado = Boolean(await lerAcesso());
  const lista = etapas(p.entrega);
  const proxima = p.status === "cancelado" ? "cancelado" : (lista[lista.indexOf(p.status) + 1] ?? p.status);
  return (
    <>
      <Link href="/admin" className="link inline-block py-2">Pedidos</Link>
      <h1 className="mt-1 text-4xl">Pedido nº {p.numero}</h1>
      <p className="mt-2">{STATUS[p.status]}, feito em {quando.format(p.criado_em)}</p>
      <div className="mt-6 grid items-start gap-6 md:grid-cols-2">
        <section className="caixa">
          <h2 className="text-2xl">Atualizar etapa</h2>
          {p.status === "cancelado" ? <p className="mt-3">Pedido cancelado. O estoque foi devolvido.</p> : (
            <div className="mt-4"><Formulario key={p.status} acao={salvarPedido} botao="Salvar etapa">
              <input type="hidden" name="id" value={p.id} />
              <div><label className="rotulo" htmlFor="status">Etapa</label>
                <select id="status" name="status" defaultValue={proxima} className="campo">{[...lista, "cancelado" as Status].map((s) => <option key={s} value={s}>{STATUS[s]}{s === p.status ? " (atual)" : ""}</option>)}</select></div>
              {p.status === "aguardando_pagamento" && <p className="aviso">Antes de confirmar, confira no app do banco se entraram {reais(p.total_centavos)}. A identificação do Pix é CC{p.numero}. Os itens ficam reservados até você cancelar.</p>}
              {p.entrega === "entrega" ? <div><label className="rotulo" htmlFor="rastreio">Código de rastreio (opcional)</label><input id="rastreio" name="rastreio" defaultValue={p.rastreio} className="campo" /></div> : <input type="hidden" name="rastreio" value={p.rastreio} />}
              {conectado ? <label className="flex min-h-11 items-center gap-3"><input type="checkbox" name="avisar" defaultChecked className="h-5 w-5 accent-rosa-forte" />Avisar o cliente no WhatsApp</label>
                : <p className="text-sm"><Link className="link" href="/admin/whatsapp">Conecte o WhatsApp</Link> para avisar o cliente automaticamente.</p>}
            </Formulario></div>
          )}
        </section>
        <section className="caixa">
          <h2 className="text-2xl">Cliente</h2>
          <p className="mt-3 font-semibold">{p.cliente_nome}</p>
          <p><a className="link inline-block py-2" href={`https://wa.me/55${p.cliente_telefone}`}>WhatsApp {mostrarTelefone(p.cliente_telefone)}</a></p>
          {p.cliente_email && <p className="break-all">{p.cliente_email}</p>}
          <p className="mt-3">{p.endereco ? <>{p.endereco.rua}, {p.endereco.numero}{p.endereco.complemento && `, ${p.endereco.complemento}`}<br />{p.endereco.bairro}, {p.endereco.cidade}/{p.endereco.uf}<br />CEP {p.endereco.cep}</> : "Vai retirar o pedido."}</p>
          {p.observacao && <p className="aviso mt-4 whitespace-pre-line">{p.observacao}</p>}
        </section>
        <section className="caixa">
          <h2 className="text-2xl">Itens</h2>
          <ul className="mt-3 space-y-2">{p.itens.map((i) => <li key={i.id} className="flex justify-between gap-3"><span>{i.quantidade}x {i.nome}</span><span className="whitespace-nowrap">{reais(i.preco_centavos * i.quantidade)}</span></li>)}</ul>
          <div className="mt-3 border-t border-linha pt-3"><p className="flex justify-between"><span>Entrega</span><span>{p.frete_centavos ? reais(p.frete_centavos) : "Grátis"}</span></p><p className="flex justify-between text-lg font-bold"><span>Total</span><span>{reais(p.total_centavos)}</span></p></div>
          <Link href={`/pedido/${p.token}`} className="link mt-3 inline-block py-2">Ver a página do cliente</Link>
        </section>
        <section className="caixa">
          <h2 className="text-2xl">Histórico</h2>
          <ul className="mt-3 space-y-2">{p.historico.map((h, i) => <li key={i}>{STATUS[h.status]} <span className="text-sm text-cafe-claro">{quando.format(h.em)}</span></li>)}</ul>
          {avisos.length > 0 && <><h3 className="mt-5 font-bold">Avisos no WhatsApp</h3><ul className="mt-2 space-y-2 text-sm">{avisos.map((a, i) => <li key={i} className={a.ok ? "" : "text-alerta"}>{STATUS[a.evento as Status]} para {a.destino === "cliente" ? "o cliente" : "a loja"}: {a.ok ? "enviado" : `falhou. ${a.erro}`}</li>)}</ul></>}
        </section>
      </div>
    </>
  );
}
